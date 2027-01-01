import { consumeOAuthCallback, type OAuthCallback } from "./oauth-flow";

export type LoginState =
  | "disabled"
  | "ready"
  | "redirecting"
  | "checking"
  | "verified"
  | "denied"
  | "failed"
  | "signed_out"
  | "logout_failed";

type IdentityService = {
  login(): Promise<void>;
  exchange(
    callback: Extract<OAuthCallback, { kind: "code" }>,
  ): Promise<boolean>;
  verifiedGithubSignIn(): Promise<boolean>;
  logout(): Promise<void>;
};

type Options = {
  enabled: boolean;
  approved: URL;
  current: URL;
  replace: (path: string) => void;
  storage: Pick<Storage, "getItem" | "setItem" | "removeItem">;
  // Project scoped, no credentials. Production supplies this from reviewed configuration.
  scope: string;
  createService: () => IdentityService;
  now?: () => number;
};

// This controller verifies identity only, not administrator permission. No
// business API calls. Only an independently approved HTTPS entry may enable it.
export function createIdentityLogin(options: Options) {
  const { approved, current, storage } = options;
  const key = `homebar-login-intent:${options.scope}:${approved.pathname}`;
  const now = options.now ?? Date.now;
  const validRoute =
    approved.protocol === "https:" &&
    !approved.search &&
    !approved.hash &&
    !approved.username &&
    !approved.password &&
    current.origin === approved.origin &&
    current.pathname === approved.pathname &&
    !current.username &&
    !current.password;
  let state: LoginState = options.enabled && validRoute ? "ready" : "disabled";
  let service: IdentityService | undefined;
  let initialized = false;
  let generation = 0;
  let cleaning = false;
  const listeners = new Set<() => void>();
  function update(next: LoginState) {
    state = next;
    for (const listener of listeners) listener();
  }
  function getService() {
    return (service ??= options.createService());
  }
  async function cleanup(next: LoginState) {
    // Remove the UI intent first. Never leave a verified UI state after a failed
    // check or logout. SDK logout is local scope; it cannot revoke old JWTs.
    cleaning = true;
    let failed = false;
    try {
      storage.removeItem(key);
    } catch {
      failed = true;
    }
    try {
      if (service) await service.logout();
    } catch {
      failed = true;
    }
    cleaning = false;
    update(failed ? "logout_failed" : next);
  }
  return {
    getState: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    invalidate() {
      ++generation;
      try {
        storage.removeItem(key);
      } catch {
        /* remain locked */
      }
      if (state !== "disabled" && !cleaning) update("signed_out");
    },
    async initialize() {
      if (initialized) return;
      initialized = true;
      const token = generation;
      if (!validRoute) return;
      try {
        const callback = consumeOAuthCallback(
          current,
          approved,
          options.replace,
        );
        if (state === "disabled") return;
        const intent = storage.getItem(key);
        if (callback.kind === "invalid") {
          storage.removeItem(key);
          update("failed");
          return;
        }
        if (callback.kind === "none" && intent !== "verified") {
          storage.removeItem(key);
          return;
        }
        if (callback.kind === "code") {
          const issued = intent?.startsWith("pending:")
            ? Number(intent.slice(8))
            : NaN;
          const age = now() - issued;
          // Consume the same-tab intent before any asynchronous network work.
          storage.removeItem(key);
          if (!Number.isSafeInteger(issued) || age < 0 || age > 10 * 60_000) {
            update("failed");
            return;
          }
        }
        update("checking");
        const verified =
          callback.kind === "code"
            ? await getService().exchange(callback)
            : await getService().verifiedGithubSignIn();
        if (token !== generation) return;
        if (!verified) {
          await cleanup("denied");
          return;
        }
        storage.setItem(key, "verified");
        update("verified");
      } catch {
        if (token === generation) await cleanup("failed");
      }
    },
    async login() {
      if (
        !initialized ||
        !["ready", "failed", "denied", "signed_out"].includes(state)
      )
        return;
      const token = ++generation;
      update("redirecting");
      try {
        storage.setItem(key, `pending:${now()}`);
        await getService().login();
      } catch {
        if (token === generation) await cleanup("failed");
      }
    },
    async logout() {
      if (state !== "verified" && state !== "logout_failed") return;
      update("checking");
      await cleanup("signed_out");
    },
  };
}
