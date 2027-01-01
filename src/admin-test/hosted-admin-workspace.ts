import { createAdminWorkspace } from "./admin-workspace";
import { createAdminStockService } from "./admin-stock";
import { createIdentityLogin } from "../auth-test/identity-login";
import { parseProbeConfig } from "../auth-test/config";
import type { HostedIdentityConfig } from "../auth-test/hosted-identity-entry";

// Separate explicit HTTPS stock release; never called by the visitor or identity-only entry.
export function prepareHostedAdminWorkspace(
  config: HostedIdentityConfig,
  current: URL,
  storage: Storage,
  replace: (path: string) => void,
  canRead: () => boolean = () => true,
) {
  let parsed: ReturnType<typeof parseProbeConfig> | undefined;
  if (config.enabled) {
    try {
      parsed = parseProbeConfig(config.url, config.publishableKey);
    } catch {
      /* fail closed */
    }
  }
  let unsubscribe: (() => void) | undefined;
  let service: ReturnType<typeof createAdminStockService> | undefined;
  function getService() {
    if (!parsed) throw Error("LOGIN_DISABLED");
    if (!service) {
      service = createAdminStockService(
        parsed.url,
        parsed.key,
        config.approvedRedirect,
        storage,
      );
      unsubscribe = service.watch((event) => {
        if (event === "signed_out") identity.invalidate();
        else if (identity.getState() === "verified") {
          workspace.lock();
          // Avoid auth SDK callback deadlocks.
          setTimeout(() => {
            if (identity.getState() === "verified") void workspace.refresh();
          }, 0);
        }
      });
    }
    return service;
  }
  const identity = createIdentityLogin({
    enabled: config.enabled && parsed !== undefined,
    approved: config.approvedRedirect,
    current,
    replace,
    storage,
    scope: parsed ? new URL(parsed.url).hostname : "disabled",
    // OAuth identity only: owner eligibility remains a separate RPC.
    createService: () => getService().identity,
  });
  const workspace = createAdminWorkspace(identity, getService, canRead);
  return {
    identity,
    workspace,
    dispose() {
      unsubscribe?.();
      workspace.dispose();
    },
  };
}
