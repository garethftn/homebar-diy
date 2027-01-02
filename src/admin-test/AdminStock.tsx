import { IntakeForm } from "./IntakeForm";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import shell from "../app/App.module.css";
import styles from "./Inventory.module.css";
import { ShelfView, StockGradeButtons } from "../core/Shelf";
import type { StockRow } from "./stock-model";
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
  const [zh, setZh] = useState(true);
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
          <a className={shell.brand} href="./#/shelf">
            {t("‹ 返回酒架", "‹ Back to shelf")}
          </a>
          <button className={shell.languageButton} onClick={() => setZh(!zh)}>
            {zh ? "EN" : "中文"}
          </button>
        </header>
        <main className={shell.main}>
          {(!active || identity !== "verified") && (
            <h1 className={shell.pageTitle}>{t("我的酒架", "My shelf")}</h1>
          )}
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
                <OwnerShelf
                  zh={zh}
                  rows={rows}
                  more={more}
                  busy={phase === "saving"}
                  workspace={controller.workspace}
                />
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

// Mounted only with verified identity and confirmed server authorization. Unmounting
// clears modal contents, filters, and private UI state on logout/role revocation.
function OwnerShelf({
  zh,
  rows,
  more,
  busy,
  workspace,
}: {
  zh: boolean;
  rows: readonly StockRow[];
  more: boolean;
  busy: boolean;
  workspace: ReturnType<typeof createAdminWorkspace>;
}) {
  const [adding, setAdding] = useState(false);
  const t = (a: string, b: string) => (zh ? a : b);
  return (
    <>
      <ShelfView
        language={zh ? "zh" : "en"}
        rows={rows.map((row) => ({ ...row, status: row.stock_status }))}
        headingAction={
          <button
            type="button"
            className={styles.headingAdd}
            aria-label={t("新增商品", "Add item")}
            aria-haspopup="dialog"
            disabled={busy}
            onClick={() => setAdding(true)}
          >
            +
          </button>
        }
        notice={
          more && (
            <p className={styles.notice}>
              {t(
                "计数和搜索仅包含已加载记录。",
                "Counts and search cover loaded records only.",
              )}
            </p>
          )
        }
        toolbar={
          <button disabled={busy} onClick={() => void workspace.refresh()}>
            {t("刷新", "Refresh")}
          </button>
        }
        detail={(id) => {
          const row = rows.find((r) => r.id === id);
          if (row?.recorded_quantity == null) return null;
          const unit = row.recorded_unit ?? "";
          const unitZh: Record<string, string> = {
            bottle: "瓶",
            ml: "ml",
            g: "g",
            piece: "个",
          };
          return (
            <small>
              {row.recorded_quantity} {zh ? (unitZh[unit] ?? unit) : unit}{" "}
              {row.package_ml != null ? `× ${row.package_ml} ml` : ""}
            </small>
          );
        }}
        controls={(id) => {
          const row = rows.find((r) => r.id === id);
          return (
            row && (
              <StockGradeButtons
                language={zh ? "zh" : "en"}
                name={zh ? row.name_zh : row.name_en}
                status={row.stock_status}
                busy={busy}
                change={(status) => void workspace.update(id, status)}
              />
            )
          );
        }}
        footer={
          more && (
            <button
              className={styles.reset}
              disabled={busy}
              onClick={() => void workspace.loadMore()}
            >
              {t("加载更多", "Load more")}
            </button>
          )
        }
      />
      {adding && (
        <IntakeDialog
          zh={zh}
          busy={busy}
          close={() => setAdding(false)}
          workspace={workspace}
        />
      )}
    </>
  );
}

function IntakeDialog({
  zh,
  busy,
  close,
  workspace,
}: {
  zh: boolean;
  busy: boolean;
  close: () => void;
  workspace: ReturnType<typeof createAdminWorkspace>;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={styles.intakeDialog}
      aria-label={zh ? "新增商品" : "Add item"}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) close();
      }}
    >
      <IntakeForm
        zh={zh}
        busy={busy}
        cancel={close}
        save={async (input) => {
          const ok = await workspace.create(input);
          if (ok) close();
          return ok;
        }}
      />
      {busy && (
        <p role="status">
          {zh ? "等待保存确认…" : "Waiting for save confirmation…"}
        </p>
      )}
    </dialog>
  );
}
