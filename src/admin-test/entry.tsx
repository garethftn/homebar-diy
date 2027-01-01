import { createRoot } from "react-dom/client";
import { prepareHostedAdminWorkspace } from "./hosted-admin-workspace";
import { AdminStock } from "./AdminStock";
import "../styles/tokens.css";

declare const __HOMEBAR_AUTH_RELEASE__: {
  enabled: boolean;
  url: string;
  publishableKey: string;
  redirect: string;
};
const node = document.getElementById("root");
if (!node) throw Error("Missing admin root");
try {
  const config = __HOMEBAR_AUTH_RELEASE__;
  const controller = prepareHostedAdminWorkspace(
    { ...config, approvedRedirect: new URL(config.redirect) },
    new URL(window.location.href),
    window.sessionStorage,
    (path) => window.history.replaceState(null, "", path),
    () => !document.hidden,
  );
  // A hidden or restored page must not continue displaying cached private stock.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) controller.workspace.lock();
    else if (controller.identity.getState() === "verified")
      void controller.workspace.refresh();
  });
  window.addEventListener("pagehide", () => controller.workspace.lock());
  window.addEventListener("pageshow", (event) => {
    if (event.persisted && controller.identity.getState() === "verified")
      void controller.workspace.refresh();
  });
  void controller.identity.initialize();
  createRoot(node).render(<AdminStock controller={controller} />);
} catch {
  node.textContent = "管理员登录暂不可用 / Owner sign-in unavailable";
}
