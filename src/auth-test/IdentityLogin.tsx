import { useState, useSyncExternalStore } from "react";
import shell from "../app/App.module.css";
import styles from "./OAuthTest.module.css";
import type { createIdentityLogin, LoginState } from "./identity-login";

const labels = {
  zh: {
    title: "管理员登录",
    states: {
      disabled: "真实登录暂未启用",
      ready: "使用 GitHub 账号验证身份",
      redirecting: "正在跳转至 GitHub…",
      checking: "正在验证身份…",
      verified: "GitHub 身份已验证",
      denied: "身份未通过验证",
      failed: "登录未完成，请重试",
      signed_out: "已退出登录",
      logout_failed: "退出未完成，请重试",
    },
    login: "使用 GitHub 登录",
    logout: "退出登录",
    note: "仅限已授权的身份验证测试。首次登录可能创建账号；管理员权限另行授权。此页面不调用库存或其他业务接口。",
  },
  en: {
    title: "Admin sign-in",
    states: {
      disabled: "Live sign-in is disabled",
      ready: "Verify your identity with GitHub",
      redirecting: "Opening GitHub…",
      checking: "Verifying identity…",
      verified: "GitHub identity verified",
      denied: "Identity not verified",
      failed: "Sign-in incomplete. Try again.",
      signed_out: "Signed out",
      logout_failed: "Sign-out incomplete. Try again.",
    },
    login: "Sign in with GitHub",
    logout: "Sign out",
    note: "Authorized identity testing only. First sign-in may create an account; administrator access is separate. This page does not call inventory or other business interfaces.",
  },
} satisfies Record<
  string,
  {
    title: string;
    states: Record<LoginState, string>;
    login: string;
    logout: string;
    note: string;
  }
>;

// Identity-only screen. No inventory, profile bootstrap, or role mutation.
// A future approved entry supplies and initializes the controller exactly once.
export function IdentityLogin({
  controller,
}: {
  controller: ReturnType<typeof createIdentityLogin>;
}) {
  const state = useSyncExternalStore(
    controller.subscribe,
    controller.getState,
    controller.getState,
  );
  const [zh, setZh] = useState(true);
  const t = zh ? labels.zh : labels.en;
  const canLogin = ["ready", "denied", "failed", "signed_out"].includes(state);
  const canLogout = state === "verified" || state === "logout_failed";
  return (
    <div className={shell.shell} lang={zh ? "zh-CN" : "en"}>
      <div className={shell.frame}>
        <header className={shell.header}>
          <span className={shell.brand}>Homebar DIY</span>
          <button
            type="button"
            className={shell.languageButton}
            onClick={() => setZh(!zh)}
          >
            {zh ? "EN" : "中文"}
          </button>
        </header>
        <main className={`${shell.main} ${styles.main}`}>
          <h1 className={shell.pageTitle}>{t.title}</h1>
          <section className={styles.panel} aria-label={t.title}>
            <div
              className={styles.status}
              data-state={state}
              role="status"
              aria-live="polite"
            >
              <span className={styles.dot} aria-hidden="true" />
              <h2>{t.states[state]}</h2>
            </div>
            <div className={styles.actions}>
              {canLogout ? (
                <button
                  type="button"
                  className={styles.secondary}
                  onClick={() => void controller.logout()}
                >
                  {t.logout}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!canLogin}
                  className={styles.primary}
                  onClick={() => void controller.login()}
                >
                  {t.login}
                </button>
              )}
            </div>
          </section>
          <p className={styles.safety}>{t.note}</p>
        </main>
      </div>
    </div>
  );
}
