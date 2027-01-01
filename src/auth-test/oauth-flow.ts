import { createClient } from "@supabase/supabase-js";
import { parseProbeConfig } from "./config";

export type OAuthCallback =
  | { kind: "none" }
  | { kind: "invalid" }
  | { kind: "code"; code: string; flowId?: string };

export function validateOAuthRedirect(redirect: URL) {
  if (
    redirect.search ||
    redirect.hash ||
    redirect.username ||
    redirect.password ||
    (redirect.protocol !== "https:" &&
      !(redirect.protocol === "http:" && redirect.hostname === "127.0.0.1"))
  )
    throw Error("INVALID_REDIRECT");
  return redirect.href;
}

// Exact same origin/path, PKCE query only. Strip sensitive parameters before
// any asynchronous exchange, even when the response is malformed/denied.
export function consumeOAuthCallback(
  current: URL,
  approved: URL,
  replace: (cleanPath: string) => void,
): OAuthCallback {
  validateOAuthRedirect(approved);
  if (
    current.origin !== approved.origin ||
    current.pathname !== approved.pathname
  )
    return { kind: "invalid" };
  if (!current.search && !current.hash) return { kind: "none" };
  replace(approved.pathname);
  if (current.hash || current.username || current.password)
    return { kind: "invalid" };
  const q = current.searchParams;
  if (q.has("error") || q.has("error_code") || q.has("error_description"))
    return { kind: "invalid" };
  if ([...q.keys()].some((k) => k !== "code" && k !== "sb_flow_id"))
    return { kind: "invalid" };
  const codes = q.getAll("code"),
    flows = q.getAll("sb_flow_id");
  const valid = (v: string | undefined, max: number): v is string =>
    typeof v === "string" &&
    v.length > 0 &&
    v.length <= max &&
    !/\s/.test(v) &&
    ![...v].some((c) => c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127);
  if (
    codes.length !== 1 ||
    !valid(codes[0], 2048) ||
    flows.length > 1 ||
    (flows.length === 1 && !valid(flows[0], 512))
  )
    return { kind: "invalid" };
  return flows[0]
    ? { kind: "code", code: codes[0], flowId: flows[0] }
    : { kind: "code", code: codes[0] };
}

// Only initialize in an explicitly enabled, owner-approved login deployment.
// Session storage is same-tab, scoped to project and return path; closing the tab
// ends local persistence. No login, code exchange or provider token logging on import.
export function createOAuthClient(
  url: unknown,
  key: unknown,
  redirect: URL,
  storage: Storage,
) {
  const config = parseProbeConfig(url, key);
  const target = validateOAuthRedirect(redirect);
  const storageKey =
    "homebar-admin-" +
    new URL(config.url).hostname +
    "-" +
    encodeURIComponent(redirect.pathname);
  const client = createClient(config.url, config.key, {
    auth: {
      flowType: "pkce",
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      storageKey,
      storage,
    },
  });
  async function verifiedGithubSignIn() {
    const { data, error } = await client.auth.getUser();
    const u = data.user;
    return (
      !error &&
      !!u &&
      u.is_anonymous === false &&
      u.app_metadata.provider === "github" &&
      u.identities?.length === 1 &&
      u.identities[0]?.provider === "github"
    );
  }
  return {
    client,
    verifiedGithubSignIn,
    async login() {
      const { error } = await client.auth.signInWithOAuth({
        provider: "github",
        options: { redirectTo: target },
      });
      if (error) throw Error("LOGIN_FAILED");
    },
    async exchange(callback: Extract<OAuthCallback, { kind: "code" }>) {
      const { error } = await client.auth.exchangeCodeForSession(
        callback.code,
        callback.flowId ? { flowId: callback.flowId } : undefined,
      );
      if (error) throw Error("LOGIN_FAILED");
      return verifiedGithubSignIn();
    },
    async logout() {
      const { error } = await client.auth.signOut({ scope: "local" });
      if (error) throw Error("LOGOUT_FAILED");
    },
  };
}
