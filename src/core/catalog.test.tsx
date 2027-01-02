import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CatalogPage } from "./CatalogPage";
import {
  appendDiyHistory,
  estimateDemoAbv,
  recipeCanOrder,
  type DiyHistoryEntry,
  demoIngredients,
  demoRecipes,
  matchDemoRecipes,
  rankDemoRecipes,
  recipeAvailability,
  recipeMissing,
  type DemoRecipe,
} from "./catalog";

const recipeById = (id: string) =>
  demoRecipes.find((recipe) => recipe.id === id)!;
describe("offline generic catalog", () => {
  it("has unique ingredients and recipes with complete bilingual names and amounts", () => {
    const ingredientIds = new Set(demoIngredients.map((i) => i.id));
    expect(ingredientIds.size).toBe(demoIngredients.length);
    expect(new Set(demoRecipes.map((i) => i.id)).size).toBe(demoRecipes.length);
    for (const recipe of demoRecipes) {
      expect(recipe.name_zh).not.toBe("");
      expect(recipe.name_en).not.toBe("");
      expect(recipe.ingredients.length).toBe(recipe.amounts.length);
      expect(recipe.ingredients.every((id) => ingredientIds.has(id))).toBe(
        true,
      );
      expect(recipe.amounts.every((amount) => amount > 0)).toBe(true);
      if (recipe.zeroVerified)
        expect(
          recipe.ingredients.every(
            (id) =>
              demoIngredients.find((i) => i.id === id)?.category !== "spirit",
          ),
        ).toBe(true);
    }
  });
  it("fails closed for missing stock and treats optional ice as nonblocking", () => {
    const recipe = recipeById("rum-cola");
    expect(recipeAvailability(recipe, {})).toBe(0);
    expect(
      recipeAvailability(recipe, { rum: "full", cola: "low", ice: "out" }),
    ).toBe(75);
    expect(recipeAvailability(recipe, { rum: "full", cola: "full" })).toBe(100);
    expect(recipeAvailability(recipe, { rum: "out", cola: "full" })).toBe(0);
    expect(recipeMissing(recipe, { rum: "full" })).toEqual(["cola"]);
    expect(
      recipeAvailability({ ...recipe, ingredients: [] } as DemoRecipe, {}),
    ).toBe(0);
  });
  it("orders unavailable drinks after all viable ones, even on stronger taste", () => {
    const rank = rankDemoRecipes(
      { rum: "full", cola: "full" },
      { flavor: "tea" },
    );
    expect(rank[0]?.recipe.id).toBe("rum-cola");
    expect(rank[0]?.score).toBe(30);
    expect(rank.find((item) => item.recipe.id === "whiskey-tea")?.score).toBe(
      70,
    );
    expect(rankDemoRecipes({ rum: "full", cola: "full" })[0]?.score).toBe(65);
  });
  it("filters zero-style recipes before ranking and supports bilingual search", () => {
    expect(
      rankDemoRecipes({}, { zeroOnly: true }).every(
        (r) => r.recipe.zeroVerified,
      ),
    ).toBe(true);
    expect(rankDemoRecipes({}, { zeroOnly: true, query: "朗姆" })).toEqual([]);
    expect(
      rankDemoRecipes({}, { query: "LEMON" }).some(
        (r) => r.recipe.id === "gin-lemon-soda",
      ),
    ).toBe(true);
    expect(
      rankDemoRecipes({}, { query: "柠檬" }).some(
        (r) => r.recipe.id === "lemon-soda",
      ),
    ).toBe(true);
  });
  it("matches exact sets regardless of order, duplicates and optional ice; preserves stock separately", () => {
    const match = matchDemoRecipes(["ice", "cola", "rum", "cola"], {
      rum: "full",
    });
    expect(match.kind).toBe("exact");
    expect(match.matches[0]?.recipe.id).toBe("rum-cola");
    expect(match.matches[0]?.availability).toBe(0);
    expect(match.matches[0]?.similarity).toBe(1);
  });
  it("finds near matches with differences, no selection and unknown inputs", () => {
    expect(matchDemoRecipes([], {}).kind).toBe("empty");
    expect(matchDemoRecipes(["not-in-catalog"], {}).kind).toBe("invalid");
    const match = matchDemoRecipes(["rum"], {});
    expect(match.kind).toBe("near");
    expect(match.matches.length).toBe(2);
    expect(
      match.matches.every(
        (m) => m.missing.length === 1 && m.similarity === 0.5,
      ),
    ).toBe(true);
    expect(matchDemoRecipes(["ice"], {})).toEqual({
      kind: "unknown",
      matches: [],
    });
  });
  it.each(["menu", "mix", "taste"] as const)(
    "renders %s with explicit offline boundary and no network",
    (mode) => {
      const network = vi.fn();
      vi.stubGlobal("fetch", network);
      try {
        const en = renderToStaticMarkup(
          <CatalogPage mode={mode} language="en" stock={{}} />,
        );
        const zh = renderToStaticMarkup(
          <CatalogPage mode={mode} language="zh" stock={{}} />,
        );
        expect(en).toContain("Demo mode");
        expect(zh).toContain("演示模式");
        expect(en).toContain(
          mode === "mix" ? "Match recipes" : "sample drinks",
        );
        expect(en).not.toContain("https://");
        expect(network).not.toHaveBeenCalled();
      } finally {
        vi.unstubAllGlobals();
      }
    },
  );
});

describe("refined menu and DIY", () => {
  it("combines base, stock availability, and zero-style hard filters", () => {
    const stock = {
      rum: "full",
      cola: "low",
      gin: "full",
      tonic: "full",
      lemon: "full",
      "soda-water": "full",
    } as const;
    expect(
      rankDemoRecipes(stock, { base: "rum", availability: "low" }).map(
        (x) => x.recipe.id,
      ),
    ).toEqual(["rum-cola"]);
    expect(
      rankDemoRecipes(stock, { base: "gin", availability: "full" }).map(
        (x) => x.recipe.id,
      ),
    ).toEqual(["gin-lemon-soda", "tonic-gin"]);
    expect(rankDemoRecipes(stock, { base: "spirit", zeroOnly: true })).toEqual(
      [],
    );
    expect(
      rankDemoRecipes(stock, { base: "none", availability: "craftable" }).every(
        (x) => x.recipe.zeroVerified,
      ),
    ).toBe(true);
    expect(
      rankDemoRecipes(stock, { availability: "out" }).every(
        (x) => x.availability === 0,
      ),
    ).toBe(true);
  });
  it("estimates only known sample liquids and preserves existing quantities", () => {
    const rumCola = recipeById("rum-cola");
    expect(estimateDemoAbv(rumCola)).toBe(8);
    expect(estimateDemoAbv({ ...rumCola, amounts: [50, 50] })).toBe(20);
    expect(estimateDemoAbv({ ...rumCola, amounts: [50, 0] })).toBeUndefined();
    expect(
      estimateDemoAbv({ ...rumCola, ingredients: ["rum", "unknown"] }),
    ).toBeUndefined();
    expect(
      demoRecipes.every((recipe) => (estimateDemoAbv(recipe) ?? 0) < 20),
    ).toBe(true);
    expect(rumCola.amounts).toEqual([30, 120]);
    const zh = renderToStaticMarkup(
      <CatalogPage mode="menu" language="zh" stock={{}} />,
    );
    expect(zh).not.toContain("攒劲");
    expect(zh).not.toContain("含酒精");
  });
  it("enforces missing-order rules; scheduled can explicitly preorder unavailable recipes", () => {
    expect(recipeCanOrder(100)).toBe(true);
    expect(recipeCanOrder(75)).toBe(true);
    expect(recipeCanOrder(0)).toBe(false);
    expect(recipeCanOrder(0, true)).toBe(true);
    expect(recipeCanOrder(NaN, true)).toBe(false);
    const enabled = vi.fn(() => null);
    const html = renderToStaticMarkup(
      <CatalogPage
        mode="menu"
        language="en"
        stock={{ rum: "full", cola: "full" }}
        onOrder={enabled}
      />,
    );
    const preorder = renderToStaticMarkup(
      <CatalogPage
        mode="menu"
        language="en"
        stock={{}}
        onOrder={enabled}
        allowMissingOrder
      />,
    );
    const orderButton = (text: string, label: string) =>
      [...text.matchAll(/<button[^>]*>/g)]
        .map((x) => x[0])
        .find((tag) => tag.includes(label));
    expect(orderButton(html, "Order · Rum &amp; cola")).not.toContain(
      "disabled",
    );
    expect(orderButton(html, "Order · Gin &amp; tonic")).toContain("disabled");
    expect(orderButton(preorder, "Preorder · Gin &amp; tonic")).not.toContain(
      "disabled",
    );
    for (const markup of [html, preorder]) {
      const cards = [...markup.matchAll(/<article[^>]*>(.*?)<\/article>/gs)];
      expect(cards).toHaveLength(demoRecipes.length);
      for (const card of cards) {
        expect(card[1]).toMatch(
          /<h2>[^<]+<\/h2><button[^>]*aria-label="(?:Order|Preorder) · [^"]+"/,
        );
        expect(
          card[1]!.match(/<button[^>]*aria-label="(?:Order|Preorder) · /g),
        ).toHaveLength(1);
      }
    }
    expect(enabled).not.toHaveBeenCalled();
  });
  it("stores bounded, deduplicated memory history and renders previously revealed mixes", () => {
    let rows: readonly DiyHistoryEntry[] = [];
    expect(appendDiyHistory(rows, [], {})).toBe(rows);
    expect(appendDiyHistory(rows, ["invalid"], {})).toBe(rows);
    for (let i = 0; i < 24; i++)
      rows = appendDiyHistory(rows, ["rum", "cola", "rum"], {});
    expect(rows.length).toBe(20);
    expect(rows[0]).toMatchObject({
      id: 24,
      kind: "exact",
      ingredientIds: ["rum", "cola"],
      recipeIds: ["rum-cola"],
    });
    expect(rows[19]?.id).toBe(5);
    rows = appendDiyHistory(rows, ["ice"], {});
    expect(rows[0]).toMatchObject({ kind: "unknown", recipeIds: [] });
    const html = renderToStaticMarkup(
      <CatalogPage mode="mix" language="en" stock={{}} history={rows} />,
    );
    expect(html).toContain("Mix history");
    expect(html).toContain("Mystery mix");
    expect(html).toContain("Rum &amp; cola");
  });
});
