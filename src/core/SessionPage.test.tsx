import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SessionPage } from "./SessionPage";
import { newParty, transitionParty } from "./session";

const recipes = [
  {
    id: "r1",
    name_zh: "演示饮品",
    name_en: "Demo drink",
    ingredients: ["juice", "soda"],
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
      expect(html).toContain("Publish gathering");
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
      />,
    );
    expect(html).toContain("已安排 · 可预订");
    expect(html).toContain("开始营业");
    expect(html).not.toContain("发布聚会");
    expect(html).not.toContain("Submit demo order");
  });
});
