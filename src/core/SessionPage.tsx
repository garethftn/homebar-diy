import { useState } from "react";
import {
  available,
  demoGuestId,
  demoQuota,
  newParty,
  summarizePreparation,
  transitionParty,
  usedQuota,
  type Command,
  type DemoRecipe,
  type DemoStock,
  type DemoError,
  type Party,
} from "./session";
import { ingredientName } from "./catalog";
import styles from "./SessionPage.module.css";

export function SessionPage({
  language,
  recipes,
  stock,
  state,
  onStateChange,
  initialRole = "guest",
}: {
  language: "zh" | "en";
  recipes: readonly DemoRecipe[];
  stock: DemoStock;
  state?: Party;
  onStateChange?: (party: Party) => void;
  initialRole?: "guest" | "owner";
}) {
  const zh = language === "zh";
  const t = (a: string, b: string) => (zh ? a : b);
  const [internalParty, setInternalParty] = useState(newParty);
  const party = state ?? internalParty;
  const setParty = onStateChange ?? setInternalParty;
  const [role, setRole] = useState<"owner" | "guest">(initialRole);
  const [chosen, setChosen] = useState("");
  const [memberId, setMemberId] = useState("");
  const [tempName, setTempName] = useState("");
  const [error, setError] = useState<DemoError | null>(null);
  const localRecipe = recipes.find((r) => r.id === chosen) ?? recipes[0];
  const manualMember =
    party.members.find((m) => m.id === memberId) ?? party.members[0];
  const owner = role === "owner";
  const joined = party.members.some((m) => m.id === demoGuestId);
  const phaseNames = {
    draft: t("未发布", "Draft"),
    scheduled: t("已安排 · 可预订", "Scheduled · reservations"),
    open: t("营业中", "Open"),
    closed: t("已打烊", "Closed"),
    archived: t("已归档", "Archived"),
  };
  const orderNames = {
    reserved:
      party.phase === "scheduled"
        ? t("已接单 · 待营业", "Order received · awaiting opening")
        : t("待备料", "Awaiting ingredients"),
    pending: t("待接单", "Pending"),
    accepted: t("已接单", "Accepted"),
    completed: t("已完成", "Completed"),
    cancelled: t("已取消", "Cancelled"),
  };
  const errors: Record<DemoError, string> = {
    state: t("当前状态不允许此操作", "Action unavailable in this state"),
    permission: t("演示身份不允许此操作", "Not allowed for this demo role"),
    membership: t("需要先加入演示聚会", "Join the demo gathering first"),
    quota: t("已达人数对应的杯数上限", "Participant quota reached"),
    unavailable: t(
      "所需原料不足，不能提交或接单",
      "Required ingredients unavailable",
    ),
    recipe: t("请选择有效饮品", "Choose a valid drink"),
    name: t(
      "请输入 1–32 个字符的虚拟昵称",
      "Enter a 1–32 character fictional nickname",
    ),
    order: t("未找到演示订单", "Demo order not found"),
    reason: t(
      "取消制作中的订单须选择原因",
      "Choose a reason to cancel an accepted demo order",
    ),
  };
  function dispatch(command: Command) {
    const result = transitionParty(party, command, recipes, stock);
    if (result.ok) {
      setParty(result.party);
      setError(null);
    } else setError(result.error);
  }
  const visible = party.orders.filter(
    (o) => owner || o.memberId === demoGuestId,
  );
  const preparation = owner ? summarizePreparation(party, stock) : null;
  const gradeNames = {
    full: t("充足档位", "Full grade"),
    low: t("少量档位", "Low grade"),
    out: t("缺货档位", "Out of stock"),
  };
  const selectedMember = manualMember?.id;
  const canOrder = owner && party.phase === "open" && !!manualMember;
  const remaining = selectedMember
    ? demoQuota - usedQuota(party, selectedMember)
    : 0;
  return (
    <section className={styles.page} aria-labelledby="page-heading">
      <h1 id="page-heading" tabIndex={-1}>
        {t("聚会与点单", "Gathering & orders")}
      </h1>
      <p className={styles.notice} role="note">
        {t(
          "流程演示 · 非真实订单。仅内存数据，刷新后重置，不会连接云端或扣减库存。",
          "Workflow demo · not real orders. Memory-only; resets on refresh. No cloud requests or stock deductions.",
        )}
      </p>
      <div
        className={styles.switch}
        aria-label={t("虚拟演示角色", "Simulated role")}
      >
        <button
          type="button"
          aria-pressed={owner}
          onClick={() => {
            setRole("owner");
            setError(null);
          }}
        >
          {t("模拟主人", "Simulated host")}
        </button>
        <button
          type="button"
          aria-pressed={!owner}
          onClick={() => {
            setRole("guest");
            setError(null);
          }}
        >
          {t("模拟客人", "Simulated guest")}
        </button>
      </div>
      <div className={styles.panel}>
        <h2>{t("演示聚会", "Demo gathering")}</h2>
        <p className={styles.status} aria-live="polite">
          {phaseNames[party.phase]}
        </p>
        {owner ? (
          <div className={styles.actions}>
            {party.phase === "draft" && (
              <button
                type="button"
                onClick={() => dispatch({ type: "publish", actor: role })}
              >
                {t("发布聚会", "Publish gathering")}
              </button>
            )}
            {party.phase === "scheduled" && (
              <button
                type="button"
                onClick={() => dispatch({ type: "open", actor: role })}
              >
                {t("开始营业", "Open bar")}
              </button>
            )}
            {party.phase === "open" && (
              <button
                type="button"
                onClick={() => dispatch({ type: "close", actor: role })}
              >
                {t(
                  "打烊并取消未备齐预订",
                  "Close & cancel unresolved reservations",
                )}
              </button>
            )}
            {party.phase === "closed" && (
              <button
                type="button"
                disabled={party.orders.some(
                  (o) => o.phase === "pending" || o.phase === "accepted",
                )}
                onClick={() => dispatch({ type: "archive", actor: role })}
              >
                {t("归档已结清聚会", "Archive resolved gathering")}
              </button>
            )}
            {party.phase === "archived" && (
              <button
                type="button"
                onClick={() => {
                  setParty(newParty());
                  setError(null);
                  setMemberId("");
                }}
              >
                {t("新演示聚会", "New demo gathering")}
              </button>
            )}
          </div>
        ) : (
          <>
            {joined ? (
              <p>
                {t(
                  "已加入演示 · 非真实邀请",
                  "Demo joined · no real invitation",
                )}
              </p>
            ) : (
              <button
                type="button"
                disabled={!["scheduled", "open"].includes(party.phase)}
                onClick={() => dispatch({ type: "join", actor: role })}
              >
                {t("加入演示聚会", "Join demo gathering")}
              </button>
            )}
          </>
        )}
      </div>
      {preparation && party.phase !== "draft" && (
        <section className={styles.panel} aria-labelledby="prep-heading">
          <h2 id="prep-heading">
            {t("预订备料（演示）", "Preorder preparation (demo)")}
          </h2>
          <p role="status">
            {t("未完成", "Outstanding")}: {preparation.outstanding}{" "}
            {t("杯", "cups")} · {t("已完成", "Completed")}:{" "}
            {preparation.completed} {t("杯", "cups")}
          </p>
          <p className={styles.notice}>
            {t(
              "仅汇总未完成预订的配方需求；库存档位不代表可供应数量，实际可用量与短缺量未知。",
              "Outstanding preorder recipe demand only. Stock grades are not measured quantities; actual stock and shortages are unknown.",
            )}
          </p>
          {preparation.outstanding === 0 ? (
            <p>{t("暂无待备料预订", "No outstanding preorders")}</p>
          ) : (
            <>
              <h3>{t("饮品需求", "Drink demand")}</h3>
              <ul className={styles.prepList}>
                {preparation.drinks.map(({ key, recipe, cups }) => (
                  <li key={key}>
                    <span>{zh ? recipe.name_zh : recipe.name_en}</span>
                    <strong>
                      {cups} {t("杯", "cups")}
                    </strong>
                  </li>
                ))}
              </ul>
              <h3>{t("原料需求", "Ingredient demand")}</h3>
              <ul className={styles.prepList}>
                {preparation.ingredients.map((item) => (
                  <li key={item.id}>
                    <span>
                      {ingredientName(item.id, language)}
                      <small
                        className={
                          item.grade === "out"
                            ? styles.missingGrade
                            : styles.notice
                        }
                      >
                        {gradeNames[item.grade]}
                      </small>
                    </span>
                    <strong>
                      {item.knownMl > 0
                        ? `${item.knownMl} ml`
                        : t("数量未知", "Quantity unknown")}
                      {item.hasUnknown &&
                        item.knownMl > 0 &&
                        t(" + 未知量", " + unknown")}
                    </strong>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}
      {owner && party.phase === "open" && (
        <form
          className={styles.panel}
          onSubmit={(e) => {
            e.preventDefault();
            dispatch({ type: "temporary", actor: role, name: tempName });
            setTempName("");
          }}
        >
          <h2>{t("临时参加者", "Temporary participant")}</h2>
          <label>
            {t(
              "虚构昵称（勿填真实姓名）",
              "Fictional nickname (no real names)",
            )}
            <input
              value={tempName}
              maxLength={32}
              required
              onChange={(e) => setTempName(e.target.value)}
            />
          </label>
          <button type="submit">
            {t("添加临时参加者", "Add temporary participant")}
          </button>
        </form>
      )}
      {canOrder && (
        <details className={styles.panel}>
          <summary>
            {t(
              "模拟主人录单（可选）",
              "Simulated host manual entry (optional)",
            )}
          </summary>
          <form
            className={styles.manualForm}
            onSubmit={(e) => {
              e.preventDefault();
              if (selectedMember && localRecipe)
                dispatch({
                  type: "order",
                  actor: role,
                  memberId: selectedMember,
                  recipeId: localRecipe.id,
                });
            }}
          >
            <label>
              {t("参加者", "Participant")}
              <select
                value={selectedMember ?? ""}
                onChange={(e) => setMemberId(e.target.value)}
              >
                {party.members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.id === demoGuestId
                      ? t("演示客人", "Demo guest")
                      : m.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t("饮品", "Drink")}
              <select
                value={localRecipe?.id ?? ""}
                onChange={(e) => setChosen(e.target.value)}
              >
                {recipes.map((r) => (
                  <option value={r.id} key={r.id}>
                    {zh ? r.name_zh : r.name_en} ·{" "}
                    {available(r, stock)
                      ? t("可制作", "Available")
                      : t("缺料", "Missing ingredients")}
                  </option>
                ))}
              </select>
            </label>
            <p>
              {t("剩余杯数（演示）", "Remaining demo quota")}: {remaining} /{" "}
              {demoQuota}
            </p>
            <button
              type="submit"
              disabled={
                !localRecipe ||
                remaining === 0 ||
                (party.phase === "open" && !available(localRecipe, stock))
              }
            >
              {t("提交模拟口头订单", "Submit simulated manual order")}
            </button>
          </form>
        </details>
      )}
      {error && (
        <p role="alert" className={styles.notice}>
          {errors[error]}
        </p>
      )}
      <div className={styles.panel}>
        <h2>
          {owner
            ? t("演示全部订单", "All demo orders")
            : t("我的演示订单", "My demo orders")}
        </h2>
        {!owner && joined && (
          <p>
            {t("剩余杯数（演示）", "Remaining demo quota")}:{" "}
            {demoQuota - usedQuota(party, demoGuestId)} / {demoQuota}
          </p>
        )}
        {visible.length === 0 && (
          <p>
            {owner
              ? t("暂无演示订单", "No demo orders")
              : t(
                  "暂无演示订单，请在酒单或 DIY 选择饮品后点单。",
                  "No demo orders. Choose a drink in Menu or DIY to order.",
                )}
          </p>
        )}
        <ul className={styles.orders}>
          {visible.map((order) => (
            <li key={order.id}>
              <div className={styles.row}>
                <strong>
                  {zh ? order.recipe.name_zh : order.recipe.name_en}
                </strong>
                <span>{orderNames[order.phase]}</span>
              </div>
              <p>
                {owner && order.memberId !== demoGuestId
                  ? party.members.find((m) => m.id === order.memberId)?.name
                  : t("演示客人", "Demo guest")}{" "}
                ·{" "}
                {order.source === "manual"
                  ? t("口头", "Verbal")
                  : t("客人", "Guest")}
                {order.reason === "closed"
                  ? t(" · 打烊前未备齐", " · unresolved at closing")
                  : order.reason === "demo-unable"
                    ? t(
                        " · 模拟无法制作",
                        " · simulated preparation unavailable",
                      )
                    : ""}
              </p>
              {order.phase === "reserved" &&
                !available(order.recipe, stock) && (
                  <p>
                    {t(
                      "缺少所需原料，备齐后由主人处理。",
                      "Missing ingredients. The host can handle this when stocked.",
                    )}
                  </p>
                )}
              {!owner &&
                order.phase === "reserved" &&
                party.phase === "scheduled" && (
                  <label>
                    {t("更换预订饮品", "Change reserved drink")}
                    <select
                      value={order.recipe.id}
                      onChange={(e) =>
                        dispatch({
                          type: "edit",
                          actor: role,
                          orderId: order.id,
                          recipeId: e.target.value,
                        })
                      }
                    >
                      {recipes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {zh ? r.name_zh : r.name_en}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              <div className={styles.actions}>
                {owner &&
                  (order.phase === "pending" ||
                    (order.phase === "reserved" && party.phase === "open")) && (
                    <button
                      type="button"
                      disabled={!available(order.recipe, stock)}
                      onClick={() =>
                        dispatch({
                          type: "accept",
                          actor: role,
                          orderId: order.id,
                        })
                      }
                    >
                      {order.phase === "reserved"
                        ? t("备齐并接单", "Accept when stocked")
                        : t("接单", "Accept")}
                    </button>
                  )}
                {owner && order.phase === "accepted" && (
                  <button
                    type="button"
                    onClick={() =>
                      dispatch({
                        type: "complete",
                        actor: role,
                        orderId: order.id,
                      })
                    }
                  >
                    {t("完成", "Complete")}
                  </button>
                )}
                {(order.phase === "reserved" ||
                  order.phase === "pending" ||
                  (owner && order.phase === "accepted")) && (
                  <button
                    type="button"
                    onClick={() =>
                      dispatch({
                        type: "cancel",
                        actor: role,
                        orderId: order.id,
                        ...(order.phase === "accepted"
                          ? { reason: "demo-unable" as const }
                          : {}),
                      })
                    }
                  >
                    {order.phase === "accepted"
                      ? t(
                          "取消（模拟无法制作）",
                          "Cancel (simulated preparation unavailable)",
                        )
                      : t("取消", "Cancel")}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
