import { useState } from "react";
import { AssetTemplate } from "../app/AssetTemplate";
import {
  demoIngredients,
  ingredientName,
  matchDemoRecipes,
  rankDemoRecipes,
  recipeMissing,
  type DemoLanguage,
  type DemoRecipe,
  type DemoStock,
  type Flavor,
} from "./catalog";
import styles from "./CatalogPage.module.css";
import shell from "../app/App.module.css";

const flavorNames: Record<Flavor, Record<DemoLanguage, string>> = {
  citrus: { zh: "柑橘风味", en: "Citrus" },
  sweet: { zh: "偏甜", en: "Sweet" },
  crisp: { zh: "清爽", en: "Crisp" },
  tea: { zh: "茶香", en: "Tea" },
};
function statusText(value: number, language: DemoLanguage) {
  return value === 100
    ? language === "zh"
      ? "原料充足"
      : "Available"
    : value === 75
      ? language === "zh"
        ? "原料偏少"
        : "Low stock"
      : language === "zh"
        ? "缺少原料"
        : "Unavailable";
}
function RecipeCard({
  recipe,
  availability,
  language,
  stock,
  similarity,
  missing,
  extra,
  score,
}: {
  recipe: DemoRecipe;
  availability: number;
  language: DemoLanguage;
  stock: DemoStock;
  similarity?: number;
  missing?: readonly string[];
  extra?: readonly string[];
  score?: number;
}) {
  const t = (zh: string, en: string) => (language === "zh" ? zh : en);
  const missingStock = recipeMissing(recipe, stock);
  return (
    <article className={styles.recipe}>
      <div className={styles.recipeHeader}>
        <AssetTemplate kind="cocktail" className={styles.art} />
        <div>
          <h2>{recipe[`name_${language}`]}</h2>
          <p>
            {flavorNames[recipe.flavor][language]} ·{" "}
            {recipe.zeroVerified
              ? t("无酒精示例", "Zero-style sample")
              : t("含酒精", "Contains alcohol")}
          </p>
          <p
            className={
              availability === 0 ? styles.unavailable : styles.available
            }
          >
            {statusText(availability, language)}
          </p>
        </div>
      </div>
      {missingStock.length > 0 && (
        <p>
          {t("库存缺少：", "Out of stock: ")}
          {missingStock
            .map((id) => ingredientName(id, language))
            .join(language === "zh" ? "、" : ", ")}
        </p>
      )}
      {similarity !== undefined && (
        <p>
          {t("原料相似度：", "Ingredient similarity: ")}
          {Math.round(similarity * 100)}%
        </p>
      )}
      {missing && missing.length > 0 && (
        <p>
          {t("尚未选择：", "Not selected: ")}
          {missing.map((id) => ingredientName(id, language)).join(", ")}
        </p>
      )}
      {extra && extra.length > 0 && (
        <p>
          {t("多选：", "Extra: ")}
          {extra.map((id) => ingredientName(id, language)).join(", ")}
        </p>
      )}
      {score !== undefined && (
        <p>
          {t("示例匹配分：", "Example match score: ")}
          {score.toFixed(1)}/100
        </p>
      )}
      <details className={styles.detail}>
        <summary>{t("示例配方", "Sample recipe")}</summary>
        <ul>
          {recipe.ingredients.map((id, index) => (
            <li key={id}>
              {ingredientName(id, language)}{" "}
              <span>{recipe.amounts[index]} ml</span>
            </li>
          ))}
        </ul>
        <p>{recipe[`method_${language}`]}</p>
        <p>
          {t(
            "仅为演示用配方，不代表真实库存、标签或过敏原已核验。",
            "Illustrative recipe only; real stock, product labels and allergens are not verified.",
          )}
        </p>
      </details>
    </article>
  );
}
export function CatalogPage({
  language,
  mode,
  stock,
}: {
  language: DemoLanguage;
  mode: "menu" | "mix" | "taste";
  stock: DemoStock;
}) {
  const t = (zh: string, en: string) => (language === "zh" ? zh : en);
  const [query, setQuery] = useState("");
  const [zeroOnly, setZeroOnly] = useState(false);
  const [flavor, setFlavor] = useState<Flavor | "">("");
  const [selected, setSelected] = useState<readonly string[]>([]);
  const [showMatch, setShowMatch] = useState(false);
  const [ideaName, setIdeaName] = useState("");
  const [ideaNote, setIdeaNote] = useState("");
  const [draft, setDraft] = useState<{
    name: string;
    note: string;
    ids: readonly string[];
  } | null>(null);
  const ranked = rankDemoRecipes(stock, {
    query,
    zeroOnly,
    ...(mode === "taste" && flavor ? { flavor } : {}),
  });
  const matched = matchDemoRecipes(selected, stock);
  const isMix = mode === "mix";
  return (
    <section className={styles.catalog}>
      <h1 className={shell.pageTitle} id="page-heading" tabIndex={-1}>
        {mode === "menu"
          ? t("酒单", "Menu")
          : mode === "taste"
            ? t("口味推荐", "Taste")
            : "DIY"}
      </h1>
      <p className={styles.notice}>
        {t(
          "演示模式 · 使用虚拟原料，不访问真实库存、不发送点单。",
          "Demo mode · fictional ingredients; no real inventory or order requests.",
        )}
      </p>
      {isMix ? (
        <>
          <p>
            {t(
              "选择任意示例原料（包括无库存原料），查看配方匹配。无需输入比例。",
              "Choose any sample ingredients, including out-of-stock ones. No quantities needed.",
            )}
          </p>
          <div
            className={styles.chips}
            aria-label={t("选择原料", "Select ingredients")}
          >
            {demoIngredients.map((item) => (
              <button
                type="button"
                className={styles.chip}
                key={item.id}
                aria-pressed={selected.includes(item.id)}
                onClick={() => {
                  setSelected((current) =>
                    current.includes(item.id)
                      ? current.filter((id) => id !== item.id)
                      : [...current, item.id],
                  );
                  setShowMatch(false);
                  setDraft(null);
                }}
              >
                {item[`name_${language}`]}
                <span>
                  {statusText(
                    stock[item.id] === "full"
                      ? 100
                      : stock[item.id] === "low"
                        ? 75
                        : 0,
                    language,
                  )}
                </span>
              </button>
            ))}
          </div>
          <div className={styles.actions}>
            <button
              type="button"
              disabled={!selected.length}
              onClick={() => setShowMatch(true)}
            >
              {t("匹配配方", "Match recipes")} ({selected.length})
            </button>
            <button
              type="button"
              disabled={!selected.length}
              onClick={() => {
                setSelected([]);
                setShowMatch(false);
                setDraft(null);
              }}
            >
              {t("清空", "Clear")}
            </button>
          </div>
          {showMatch && (
            <div aria-live="polite">
              <h2>
                {matched.kind === "exact"
                  ? t("完全匹配", "Exact matches")
                  : matched.kind === "near"
                    ? t("相近配方", "Similar recipes")
                    : t("未知组合", "Mystery mix")}
              </h2>
              {matched.kind === "unknown" && (
                <p>
                  {t(
                    "没有已验证配方。这不是实际饮品，无法安全性保证或点单。",
                    "No verified recipe; not a drink or a safety guarantee and cannot be ordered.",
                  )}
                </p>
              )}
              <div className={styles.list}>
                {matched.matches.map((m) => (
                  <RecipeCard
                    key={m.recipe.id}
                    recipe={m.recipe}
                    availability={m.availability}
                    stock={stock}
                    language={language}
                    similarity={m.similarity}
                    missing={m.missing}
                    extra={m.extra}
                  />
                ))}
              </div>
              <form
                className={styles.idea}
                onSubmit={(event) => {
                  event.preventDefault();
                  setDraft({
                    name: ideaName.trim(),
                    note: ideaNote.trim(),
                    ids: [...selected],
                  });
                }}
              >
                <h2>{t("投稿草稿", "Suggestion draft")}</h2>
                <label>
                  {t("名称（可选）", "Name (optional)")}
                  <input
                    value={ideaName}
                    maxLength={60}
                    onChange={(event) => {
                      setIdeaName(event.target.value);
                      setDraft(null);
                    }}
                  />
                </label>
                <label>
                  {t("备注（可选）", "Note (optional)")}
                  <textarea
                    value={ideaNote}
                    maxLength={300}
                    rows={2}
                    onChange={(event) => {
                      setIdeaNote(event.target.value);
                      setDraft(null);
                    }}
                  />
                </label>
                <button type="submit">{t("预览草稿", "Preview draft")}</button>
                {draft && (
                  <div className={styles.notice} role="status">
                    <strong>
                      {draft.name || t("未命名组合", "Untitled mix")}
                    </strong>
                    <p>
                      {draft.ids
                        .map((id) => ingredientName(id, language))
                        .join(", ")}
                    </p>
                    {draft.note && <p>{draft.note}</p>}
                    <p>
                      {t(
                        "此草稿仅保留在页面，未提交、未发布。",
                        "Draft in this page only; not submitted or published.",
                      )}
                    </p>
                  </div>
                )}
              </form>
            </div>
          )}
        </>
      ) : (
        <>
          <label className={styles.field}>
            {t("搜索饮品或原料", "Search drinks or ingredients")}
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("例如：柠檬", "e.g. lemon")}
            />
          </label>
          {mode === "taste" && (
            <label className={styles.field}>
              {t("偏好风味", "Preferred flavor")}
              <select
                value={flavor}
                onChange={(event) =>
                  setFlavor(event.target.value as Flavor | "")
                }
              >
                <option value="">{t("不限", "Any")}</option>
                {Object.entries(flavorNames).map(([id, names]) => (
                  <option key={id} value={id}>
                    {names[language]}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={zeroOnly}
              onChange={(event) => setZeroOnly(event.target.checked)}
            />
            {t("仅无酒精示例", "Zero-style samples only")}
          </label>
          {zeroOnly && (
            <p className={styles.notice}>
              {t(
                "示例假定原料的产品标签已核实 0.0%；真实品牌尚未核验。",
                "Samples assume labels verified at 0.0%; actual products are not verified.",
              )}
            </p>
          )}
          {mode === "taste" && (
            <p className={styles.notice}>
              {t(
                "按风味匹配 70% + 库存 30% 排序，缺货始终最后。",
                "Ranked by 70% flavor + 30% stock; unavailable always last.",
              )}
            </p>
          )}
          <p role="status" className={styles.count}>
            {ranked.length}
            {t(" 款示例饮品", " sample drinks")}
          </p>
          <div className={styles.list}>
            {ranked.map((result) => (
              <RecipeCard
                key={result.recipe.id}
                recipe={result.recipe}
                availability={result.availability}
                stock={stock}
                language={language}
                {...(mode === "taste" ? { score: result.score } : {})}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
