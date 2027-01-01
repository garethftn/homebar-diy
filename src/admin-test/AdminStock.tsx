import { IntakeForm } from "./IntakeForm";
import { useState, useSyncExternalStore } from "react";
import shell from "../app/App.module.css";
import styles from "./Inventory.module.css";
import { AssetTemplate } from "../app/AssetTemplate";
import { searchStock } from "./stock-model";
import { stockStates } from "./stock-model";
import type { createAdminWorkspace, Identity } from "./admin-workspace";
import authStyles from "../auth-test/OAuthTest.module.css";

export function AdminStock({
  controller,
  preview = false,
}: {
  controller: {
    identity: Identity;
    workspace: ReturnType<typeof createAdminWorkspace>;
  };
  preview?: boolean;
}) {
  const [adding, setAdding] = useState(false);
  const [zh, setZh] = useState(true);
  const [query, setQuery] = useState("");
  const [restock, setRestock] = useState(false);
  const identity = useSyncExternalStore(
    controller.identity.subscribe,
    controller.identity.getState,
    controller.identity.getState,
  );
  const { phase, rows, more, message } = useSyncExternalStore(
    controller.workspace.subscribe,
    controller.workspace.getState,
    controller.workspace.getState,
  );
  const t = (a: string, b: string) => (zh ? a : b);
  const labels = zh
    ? { full: "充足", low: "少量", out: "无货" }
    : { full: "Full", low: "Low", out: "Out" };
  const canLogin = ["ready", "denied", "failed", "signed_out"].includes(
    identity,
  );
  const loginStatus = {
    disabled: t("登录未启用", "Sign-in disabled"),
    ready: t("使用 GitHub 验证身份", "Verify identity with GitHub"),
    redirecting: t("正在跳转至 GitHub…", "Opening GitHub…"),
    checking: t("正在验证身份或退出…", "Checking identity or signing out…"),
    verified: t("身份已验证", "Identity verified"),
    denied: t("身份未通过验证", "Identity not verified"),
    failed: t("登录未完成，请重试", "Sign-in incomplete. Try again."),
    signed_out: t("已退出登录", "Signed out"),
    logout_failed: t("退出未完成，请重试", "Sign-out incomplete. Try again."),
  };
  const active = phase === "ready" || phase === "saving";
  const visible = searchStock(rows, query, restock);
  const feedback = {
    "": "",
    created: t("商品已保存", "Item saved"),
    saved: t("库存已确认更新", "Stock update confirmed"),
    conflict: t(
      "库存已被修改，刷新后再试。",
      "Stock changed. Refresh before trying again.",
    ),
    unconfirmed: t(
      "未能确认保存结果，请刷新核对，不要重复提交。",
      "Save not confirmed. Refresh to check before trying again.",
    ),
    unavailable: t(
      "无法读取库存，请重试。",
      "Stock could not be loaded. Try again.",
    ),
  };
  return (
    <div className={shell.shell} lang={zh ? "zh-CN" : "en"}>
      <div className={shell.frame}>
        <header className={shell.header}>
          <span className={shell.brand}>Homebar DIY</span>
          <button className={shell.languageButton} onClick={() => setZh(!zh)}>
            {zh ? "EN" : "中文"}
          </button>
        </header>
        <main className={shell.main}>
          <h1 className={shell.pageTitle}>{t("库存管理", "Manage stock")}</h1>
          <p className={styles.notice}>
            {preview
              ? t("本地虚拟数据 · 不连接云端", "Local synthetic data · offline")
              : t(
                  "隔离云端测试 · 仅限已授权管理员，暂不导入真实库存。",
                  "Isolated cloud test · approved owner only; no real inventory imported.",
                )}
          </p>
          {identity !== "verified" ? (
            <section className={authStyles.panel}>
              <h2>{t("管理员登录", "Owner sign-in")}</h2>
              <p role="status">{loginStatus[identity]}</p>
              <div className={authStyles.actions}>
                {identity === "logout_failed" ? (
                  <button
                    className={authStyles.secondary}
                    onClick={() => void controller.identity.logout()}
                  >
                    {t("重试退出", "Retry sign-out")}
                  </button>
                ) : (
                  <button
                    className={authStyles.primary}
                    disabled={!canLogin}
                    onClick={() => void controller.identity.login()}
                  >
                    {preview
                      ? t("模拟管理员登录", "Simulate owner sign-in")
                      : t("使用 GitHub 登录", "Sign in with GitHub")}
                  </button>
                )}
              </div>
            </section>
          ) : (
            <>
              <div className={styles.listHead}>
                <span>
                  {active
                    ? t("管理员权限已确认", "Owner access confirmed")
                    : t("GitHub 身份已验证", "GitHub identity verified")}
                </span>
                <button
                  className={styles.exit}
                  onClick={() => {
                    setAdding(false);
                    setQuery("");
                    setRestock(false);
                    void controller.identity.logout();
                  }}
                >
                  {t("退出登录", "Sign out")}
                </button>
              </div>
              {phase === "checking" && (
                <p role="status">
                  {t(
                    "检查权限并读取库存…",
                    "Checking permission and loading stock…",
                  )}
                </p>
              )}
              {phase === "denied" && (
                <p role="alert">
                  {t(
                    "没有管理员权限，库存不可访问。",
                    "Owner permission required. Stock is inaccessible.",
                  )}
                </p>
              )}
              {(phase === "denied" ||
                phase === "error" ||
                phase === "locked") && (
                <div className={styles.filters}>
                  <button onClick={() => void controller.workspace.refresh()}>
                    {t("重新检查", "Check again")}
                  </button>
                </div>
              )}
              {active && (
                <>
                  {adding ? (
                    <IntakeForm
                      zh={zh}
                      busy={phase === "saving"}
                      cancel={() => setAdding(false)}
                      save={async (input) => {
                        const ok = await controller.workspace.create(input);
                        setAdding(false);
                        if (ok) {
                          setQuery("");
                          setRestock(false);
                        }
                        return ok;
                      }}
                    />
                  ) : (
                    <button
                      className={styles.addButton}
                      disabled={phase !== "ready"}
                      onClick={() => setAdding(true)}
                    >
                      {t("＋ 新增商品", "＋ Add item")}
                    </button>
                  )}
                  <div className={styles.summary}>
                    {stockStates.map((s) => (
                      <div key={s}>
                        <strong>
                          {rows.filter((r) => r.stock_status === s).length}
                        </strong>
                        <span>{labels[s]}</span>
                      </div>
                    ))}
                  </div>
                  <label className={styles.search}>
                    {t("搜索原料或品牌", "Search ingredient or brand")}
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.currentTarget.value)}
                    />
                  </label>
                  <div className={styles.filters}>
                    <button
                      aria-pressed={!restock}
                      onClick={() => setRestock(false)}
                    >
                      {t("全部", "All")}
                    </button>
                    <button
                      aria-pressed={restock}
                      onClick={() => setRestock(true)}
                    >
                      {t("需补货", "Restock")}
                    </button>
                    <button
                      disabled={phase === "saving"}
                      onClick={() => void controller.workspace.refresh()}
                    >
                      {t("刷新", "Refresh")}
                    </button>
                  </div>
                  {more && (
                    <p className={styles.notice}>
                      {t(
                        "计数和搜索仅包含已加载记录。",
                        "Counts and search cover loaded records only.",
                      )}
                    </p>
                  )}
                  <ul className={styles.list}>
                    {visible.map((row) => (
                      <li key={row.id}>
                        <div className={styles.itemHead}>
                          <AssetTemplate
                            kind={
                              row.category === "spirit"
                                ? "bottle"
                                : "ingredient"
                            }
                            className={styles.icon}
                          />
                          <div className={styles.itemName}>
                            <strong>{zh ? row.name_zh : row.name_en}</strong>
                            <small>
                              {row.brand ? `${row.brand} · ` : ""}
                              {labels[row.stock_status]}
                              {row.recorded_quantity != null &&
                                ` · ${row.recorded_quantity} ${zh ? (({ bottle: "瓶", ml: "ml", g: "g", piece: "个" } as Record<string, string>)[row.recorded_unit ?? ""] ?? "") : row.recorded_unit} ${row.package_ml != null ? `× ${row.package_ml} ml` : ""}`}
                            </small>
                          </div>
                        </div>
                        <div
                          className={styles.grade}
                          role="group"
                          aria-label={zh ? row.name_zh : row.name_en}
                        >
                          {stockStates.map((s) => (
                            <button
                              key={s}
                              disabled={
                                phase === "saving" || row.stock_status === s
                              }
                              aria-pressed={row.stock_status === s}
                              data-status={s}
                              onClick={() =>
                                void controller.workspace.update(row.id, s)
                              }
                            >
                              {labels[s]}
                            </button>
                          ))}
                        </div>
                      </li>
                    ))}
                  </ul>
                  {visible.length === 0 && (
                    <p>
                      {t(
                        "没有库存记录或匹配项。",
                        "No stock records or matches.",
                      )}
                    </p>
                  )}
                  {more && (
                    <button
                      className={styles.reset}
                      disabled={phase === "saving"}
                      onClick={() => void controller.workspace.loadMore()}
                    >
                      {t("加载更多", "Load more")}
                    </button>
                  )}
                </>
              )}
              <p role="status">
                {phase === "saving"
                  ? t("等待保存确认…", "Waiting for save confirmation…")
                  : feedback[message]}
              </p>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
