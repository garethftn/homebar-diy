import { createRoot } from "react-dom/client";
import { createIdentityLogin } from "./identity-login";
import { IdentityLogin } from "./IdentityLogin";
import { createOAuthClient } from "./oauth-flow";
import { parseProbeConfig } from "./config";
import "../styles/tokens.css";

export type HostedIdentityConfig = {
  // Deliberate release switch, never inferred from environment or query params.
  enabled: boolean;
  url: unknown;
  publishableKey: unknown;
  approvedRedirect: URL;
};

// No auto-mount and no environment reads. The ordinary visitor and offline
// simulation entries do not import this module. Only a separate audited release
// entry may invoke it with explicit configuration, on the approved HTTPS path.
export function prepareHostedIdentity(
  config: HostedIdentityConfig,
  current: URL,
  storage: Storage,
  replace: (path: string) => void,
) {
  let parsed: ReturnType<typeof parseProbeConfig> | undefined;
  if (config.enabled) {
    try {
      parsed = parseProbeConfig(config.url, config.publishableKey);
    } catch {
      // Missing/malformed config stays disabled, no fallback project.
    }
  }
  return createIdentityLogin({
    enabled: config.enabled && parsed !== undefined,
    approved: config.approvedRedirect,
    current,
    replace,
    storage,
    scope: parsed ? new URL(parsed.url).hostname : "disabled",
    createService: () => {
      if (!parsed) throw Error("LOGIN_DISABLED");
      return createOAuthClient(
        parsed.url,
        parsed.key,
        config.approvedRedirect,
        storage,
      );
    },
  });
}

export function mountHostedIdentity(
  config: HostedIdentityConfig,
  node: HTMLElement,
) {
  const controller = prepareHostedIdentity(
    config,
    new URL(window.location.href),
    window.sessionStorage,
    (path) => window.history.replaceState(null, "", path),
  );
  void controller.initialize();
  createRoot(node).render(<IdentityLogin controller={controller} />);
}
