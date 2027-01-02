import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SessionPage } from "./SessionPage";
import {
  demoGuestId,
  newParty,
  transitionParty,
  type Command,
  type Party,
  type DemoStock,
} from "./session";

const recipes = [
  {
    id: "r1",
    name_zh: "演示饮品",
    name_en: "Demo drink",
    ingredients: ["juice", "soda"],
    amounts: [30, 120],
  },
];
const stock = { juice: "full", soda: "low" } as const;
describe("session demonstration UI", () => {
  it("is explicitly a simulated host/guest flow and performs no fetch", () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    try {
      const html = renderToStaticMarkup(
        <SessionPage language="en" recipes={recipes} stock={stock} />,
      );
      expect(html).toContain("Workflow demo · not real orders");
      expect(html).toContain("Simulated host");
      expect(html).toContain("Simulated guest");
      expect(html).not.toContain("Publish gathering");
      expect(html).toContain("My demo orders");
      expect(html).not.toContain("Order one drink");
      expect(html).not.toContain("Reserve one drink");
      expect(html).not.toContain("<form");
      expect(html).not.toContain("Submit demo order");
      expect(fetch).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it("can resume a lifted scheduled state in Chinese", () => {
    const result = transitionParty(
      newParty(),
      { type: "publish", actor: "owner" },
      recipes,
      stock,
    );
    if (!result.ok) throw Error(result.error);
    const html = renderToStaticMarkup(
      <SessionPage
        language="zh"
        recipes={recipes}
        stock={stock}
        state={result.party}
        onStateChange={() => {}}
        initialRole="owner"
      />,
    );
    expect(html).toContain("已安排 · 可预订");
    expect(html).toContain("开始营业");
    expect(html).not.toContain("发布聚会");
    expect(html).not.toContain("Submit demo order");
  });
  it("shows preorder status and own guest record without a create-order form or activation", () => {
    function next(p: Party, c: Command, inventory: DemoStock = stock) {
      const result = transitionParty(p, c, recipes, inventory);
      if (!result.ok) throw Error(result.error);
      return result.party;
    }
    let p = next(newParty(), { type: "publish", actor: "owner" });
    p = next(p, { type: "join", actor: "guest" });
    p = next(p, {
      type: "order",
      actor: "guest",
      memberId: demoGuestId,
      recipeId: "r1",
    });
    const reservedHtml = renderToStaticMarkup(
      <SessionPage language="zh" recipes={recipes} stock={stock} state={p} />,
    );
    expect(reservedHtml).toContain("已接单 · 待营业");
    expect(reservedHtml).not.toContain("预订一杯");
    expect(reservedHtml).not.toContain("<form");
    expect(reservedHtml).not.toContain("预订备料（演示）");
    const shortage = { juice: "full" } as const;
    p = next(p, { type: "open", actor: "owner" }, shortage);
    const guestHtml = renderToStaticMarkup(
      <SessionPage
        language="zh"
        recipes={recipes}
        stock={shortage}
        state={p}
      />,
    );
    expect(guestHtml).toContain("待备料");
    expect(guestHtml).not.toContain("激活预订");
    expect(guestHtml).not.toContain("备齐并接单");
    expect(guestHtml).not.toContain("点一杯");
    expect(guestHtml).not.toContain("<form");
    const ownerHtml = renderToStaticMarkup(
      <SessionPage
        language="zh"
        recipes={recipes}
        stock={stock}
        state={p}
        initialRole="owner"
      />,
    );
    expect(ownerHtml).toContain("备齐并接单");
    expect(ownerHtml).toContain("模拟主人录单（可选）");
    expect(ownerHtml).not.toContain("激活预订");
    expect(ownerHtml).toContain("预订备料（演示）");
    expect(ownerHtml).toContain("未完成: 1 杯");
    expect(ownerHtml).toContain("30 ml");
    expect(ownerHtml).toContain("120 ml");
    expect(ownerHtml).toContain("少量档位");
    expect(ownerHtml).toContain("实际可用量与短缺量未知");
    const ownerEnglish = renderToStaticMarkup(
      <SessionPage
        language="en"
        recipes={recipes}
        stock={shortage}
        state={p}
        initialRole="owner"
      />,
    );
    expect(ownerEnglish).toContain("Preorder preparation (demo)");
    expect(ownerEnglish).toContain("Out of stock");
    expect(ownerEnglish).toContain("actual stock and shortages are unknown");
  });
});
