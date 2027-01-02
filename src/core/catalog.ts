/** Generic fictional catalog for the offline UI demonstration.
 * Do not substitute this for the owner's private inventory or published recipes.
 */
export type DemoStock = Readonly<Record<string, "full" | "low" | "out">>;
export type DemoLanguage = "zh" | "en";
export type DemoIngredient = {
  id: string;
  name_zh: string;
  name_en: string;
  category: "spirit" | "mixer" | "other";
};
export type Flavor = "citrus" | "sweet" | "crisp" | "tea";
export type BaseFilter =
  "spirit" | "none" | "rum" | "gin" | "vodka" | "whiskey";
export type AvailabilityFilter = "craftable" | "full" | "low" | "out";
export type DiyHistoryEntry = {
  id: number;
  ingredientIds: readonly string[];
  kind: "exact" | "near" | "unknown";
  recipeIds: readonly string[];
};
export type DemoRecipe = {
  id: string;
  name_zh: string;
  name_en: string;
  ingredients: readonly string[];
  amounts: readonly number[];
  flavor: Flavor;
  zeroVerified: boolean;
  method_zh: string;
  method_en: string;
};

export const demoIngredients: readonly DemoIngredient[] = [
  { id: "rum", name_zh: "朗姆酒", name_en: "Rum", category: "spirit" },
  { id: "gin", name_zh: "金酒", name_en: "Gin", category: "spirit" },
  { id: "vodka", name_zh: "伏特加", name_en: "Vodka", category: "spirit" },
  { id: "whiskey", name_zh: "威士忌", name_en: "Whiskey", category: "spirit" },
  { id: "cola", name_zh: "可乐", name_en: "Cola", category: "mixer" },
  { id: "tonic", name_zh: "汤力水", name_en: "Tonic water", category: "mixer" },
  {
    id: "orange-juice",
    name_zh: "橙汁",
    name_en: "Orange juice",
    category: "mixer",
  },
  {
    id: "pineapple-juice",
    name_zh: "菠萝汁",
    name_en: "Pineapple juice",
    category: "mixer",
  },
  { id: "lemon", name_zh: "柠檬汁", name_en: "Lemon juice", category: "other" },
  {
    id: "soda-water",
    name_zh: "苏打水",
    name_en: "Soda water",
    category: "mixer",
  },
  { id: "iced-tea", name_zh: "冷泡茶", name_en: "Iced tea", category: "mixer" },
  { id: "ice", name_zh: "冰块", name_en: "Ice", category: "other" },
];

const build = (
  id: string,
  name_zh: string,
  name_en: string,
  ingredients: readonly string[],
  amounts: readonly number[],
  flavor: Flavor,
  zeroVerified = false,
): DemoRecipe => ({
  id,
  name_zh,
  name_en,
  ingredients,
  amounts,
  flavor,
  zeroVerified,
  method_zh: "将原料倒入杯中轻轻搅匀，可选加冰。",
  method_en:
    "Pour the ingredients into a glass and stir gently. Ice is optional.",
});

export const demoRecipes: readonly DemoRecipe[] = [
  build(
    "rum-cola",
    "朗姆可乐",
    "Rum & cola",
    ["rum", "cola"],
    [30, 120],
    "sweet",
  ),
  build(
    "tonic-gin",
    "金酒汤力",
    "Gin & tonic",
    ["gin", "tonic"],
    [30, 120],
    "crisp",
  ),
  build(
    "vodka-orange",
    "伏特加橙汁",
    "Vodka orange",
    ["vodka", "orange-juice"],
    [30, 120],
    "citrus",
  ),
  build(
    "whiskey-tea",
    "威士忌冷茶",
    "Whiskey tea",
    ["whiskey", "iced-tea"],
    [25, 125],
    "tea",
  ),
  build(
    "rum-pineapple",
    "朗姆菠萝",
    "Rum pineapple",
    ["rum", "pineapple-juice"],
    [30, 120],
    "sweet",
  ),
  build(
    "gin-lemon-soda",
    "柠檬金酒气泡",
    "Lemon gin spritz",
    ["gin", "lemon", "soda-water"],
    [25, 15, 110],
    "citrus",
  ),
  build(
    "tea-soda",
    "冷茶气泡",
    "Tea spritz",
    ["iced-tea", "soda-water", "lemon"],
    [70, 80, 10],
    "tea",
    true,
  ),
  build(
    "orange-soda",
    "橙汁气泡",
    "Orange spritz",
    ["orange-juice", "soda-water"],
    [80, 70],
    "citrus",
    true,
  ),
  build(
    "pineapple-tonic",
    "菠萝汤力",
    "Pineapple tonic",
    ["pineapple-juice", "tonic"],
    [60, 90],
    "sweet",
    true,
  ),
  build(
    "lemon-soda",
    "柠檬苏打",
    "Lemon soda",
    ["lemon", "soda-water"],
    [15, 135],
    "crisp",
    true,
  ),
];

const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
export function ingredientName(id: string, language: DemoLanguage): string {
  const entry = demoIngredients.find((item) => item.id === id);
  return entry ? entry[`name_${language}`] : id;
}
export function recipeMissing(recipe: DemoRecipe, stock: DemoStock): string[] {
  return recipe.ingredients.filter(
    (id) => !["full", "low"].includes(stock[id] ?? "out"),
  );
}
export function recipeAvailability(
  recipe: DemoRecipe,
  stock: DemoStock,
): 100 | 75 | 0 {
  if (!recipe.ingredients.length || recipeMissing(recipe, stock).length)
    return 0;
  return recipe.ingredients.some((id) => stock[id] === "low") ? 75 : 100;
}

const spiritIds: ReadonlySet<string> = new Set([
  "rum",
  "gin",
  "vodka",
  "whiskey",
]);
const demoZeroLiquids: ReadonlySet<string> = new Set([
  "cola",
  "tonic",
  "orange-juice",
  "pineapple-juice",
  "lemon",
  "soda-water",
  "iced-tea",
]);
/** Before dilution; synthetic assumption only: listed spirits 40%, listed mixers 0%. */
export function estimateDemoAbv(recipe: DemoRecipe): number | undefined {
  if (
    !recipe.ingredients.length ||
    recipe.ingredients.length !== recipe.amounts.length
  )
    return undefined;
  let total = 0,
    alcohol = 0;
  for (const [index, id] of recipe.ingredients.entries()) {
    const amount = recipe.amounts[index];
    if (amount === undefined || !Number.isFinite(amount) || amount <= 0)
      return undefined;
    if (spiritIds.has(id)) alcohol += amount * 0.4;
    else if (!demoZeroLiquids.has(id)) return undefined;
    total += amount;
  }
  return total > 0 ? (100 * alcohol) / total : undefined;
}
export function recipeCanOrder(
  availability: number,
  allowMissingOrder = false,
): boolean {
  return (
    availability === 100 ||
    availability === 75 ||
    (availability === 0 && allowMissingOrder)
  );
}
export function rankDemoRecipes(
  stock: DemoStock,
  options: {
    flavor?: Flavor;
    zeroOnly?: boolean;
    query?: string;
    base?: BaseFilter;
    availability?: AvailabilityFilter;
  } = {},
) {
  const q = options.query?.trim().toLowerCase() ?? "";
  return demoRecipes
    .filter((recipe) => {
      if (options.zeroOnly && !recipe.zeroVerified) return false;
      if (
        options.base === "spirit" &&
        !recipe.ingredients.some((id) => spiritIds.has(id))
      )
        return false;
      if (
        options.base === "none" &&
        recipe.ingredients.some((id) => spiritIds.has(id))
      )
        return false;
      if (
        options.base &&
        options.base !== "spirit" &&
        options.base !== "none" &&
        !recipe.ingredients.includes(options.base)
      )
        return false;
      return [
        recipe.name_zh,
        recipe.name_en,
        ...recipe.ingredients.map((id) => ingredientName(id, "en")),
        ...recipe.ingredients.map((id) => ingredientName(id, "zh")),
      ].some((name) => name.toLowerCase().includes(q));
    })
    .map((recipe) => {
      const availability = recipeAvailability(recipe, stock);
      // Simple user-selected flavor tag, not a medical or predictive score.
      const taste = !options.flavor
        ? 50
        : recipe.flavor === options.flavor
          ? 100
          : 0;
      return {
        recipe,
        availability,
        score: (7 * taste + 3 * availability) / 10,
      };
    })
    .filter(
      ({ availability }) =>
        !options.availability ||
        (options.availability === "craftable" && availability > 0) ||
        (options.availability === "full" && availability === 100) ||
        (options.availability === "low" && availability === 75) ||
        (options.availability === "out" && availability === 0),
    )
    .sort(
      (a, b) =>
        Number(a.availability === 0) - Number(b.availability === 0) ||
        b.score - a.score ||
        b.availability - a.availability ||
        cmp(a.recipe.id, b.recipe.id),
    );
}

export function matchDemoRecipes(
  selected: readonly string[],
  stock: DemoStock,
) {
  const ids = new Set(selected);
  if (!ids.size) return { kind: "empty" as const, matches: [] };
  if ([...ids].some((id) => !demoIngredients.some((i) => i.id === id)))
    return { kind: "invalid" as const, matches: [] };
  const results = demoRecipes
    .map((recipe) => {
      const required = new Set(recipe.ingredients);
      const missing = recipe.ingredients.filter((id) => !ids.has(id));
      // Ice is an optional garnish for every sample.
      const extra = [...ids].filter((id) => id !== "ice" && !required.has(id));
      const similarity =
        (required.size - missing.length) / (required.size + extra.length);
      return {
        recipe,
        missing,
        extra,
        similarity,
        exact: !missing.length && !extra.length,
        availability: recipeAvailability(recipe, stock),
      };
    })
    .sort(
      (a, b) =>
        b.similarity - a.similarity ||
        b.availability - a.availability ||
        cmp(a.recipe.id, b.recipe.id),
    );
  const exact = results.filter((item) => item.exact);
  if (exact.length) return { kind: "exact" as const, matches: exact };
  const near = results.filter((item) => item.similarity >= 0.5).slice(0, 3);
  if (near.length) return { kind: "near" as const, matches: near };
  return {
    kind: "unknown" as const,
    matches: results.filter((item) => item.similarity > 0).slice(0, 3),
  };
}

/** Memory-only, bounded result history. Does not confer order authority. */
export function appendDiyHistory(
  history: readonly DiyHistoryEntry[],
  ingredientIds: readonly string[],
  stock: DemoStock,
): readonly DiyHistoryEntry[] {
  const result = matchDemoRecipes(ingredientIds, stock);
  if (result.kind === "empty" || result.kind === "invalid") return history;
  const id = (history[0]?.id ?? 0) + 1;
  return [
    {
      id,
      ingredientIds: [...new Set(ingredientIds)],
      kind: result.kind,
      recipeIds: result.matches.map((m) => m.recipe.id),
    },
    ...history,
  ].slice(0, 20);
}
