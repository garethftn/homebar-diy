import { mountHostedIdentity } from "./hosted-identity-entry";

declare const __HOMEBAR_AUTH_RELEASE__: {
  enabled: boolean;
  url: string;
  publishableKey: string;
  redirect: string;
};

// Values are explicitly injected by the separate audited test build only.
// This entry is never imported by the visitor application.
const node = document.getElementById("root");
if (!node) throw Error("Missing identity root");
try {
  const config = __HOMEBAR_AUTH_RELEASE__;
  mountHostedIdentity(
    {
      enabled: config.enabled,
      url: config.url,
      publishableKey: config.publishableKey,
      approvedRedirect: new URL(config.redirect),
    },
    node,
  );
} catch {
  node.textContent = "登录暂不可用 / Sign-in unavailable";
}
