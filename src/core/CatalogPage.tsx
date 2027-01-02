import { useState } from "react";
import { AssetTemplate } from "../app/AssetTemplate";
import {
  appendDiyHistory,
  demoIngredients,
  demoRecipes,
  estimateDemoAbv,
  ingredientName,
  matchDemoRecipes,
  rankDemoRecipes,
  recipeCanOrder,
  recipeMissing,
  type AvailabilityFilter,
  type BaseFilter,
  type DemoLanguage,
  type DemoRecipe,
  type DemoStock,
  type DiyHistoryEntry,
  type Flavor,
} from "./catalog";
import styles from "./CatalogPage.module.css";
import shell from "../app/App.module.css";

export type { DiyHistoryEntry } from "./catalog";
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
function matchTitle(kind: string, language: DemoLanguage) {
  return kind === "exact"
    ? language === "zh"
      ? "完全匹配"
      : "Exact matches"
    : kind === "near"
      ? language === "zh"
        ? "相近配方"
        : "Similar recipes"
      : language === "zh"
        ? "未知组合"
        : "Mystery mix";
}
type OrderHandler = (recipeId: string) => string | null;
function RecipeCard({
  recipe,
  availability,
  language,
  stock,
  similarity,
  missing,
  extra,
  score,
  onOrder,
  allowMissingOrder = false,
  showOrder = true,
  featured = false,
  onModify,
}: {
  recipe: DemoRecipe;
  availability: number;
  language: DemoLanguage;
  stock: DemoStock;
  similarity?: number;
  missing?: readonly string[];
  extra?: readonly string[];
  score?: number;
  onOrder?: OrderHandler | undefined;
  allowMissingOrder?: boolean;
  showOrder?: boolean;
  featured?: boolean;
  onModify?: (() => void) | undefined;
}) {
  const t = (zh: string, en: string) => (language === "zh" ? zh : en);
  const [feedback, setFeedback] = useState<{
    message: string;
    error: boolean;
  } | null>(null);
  const missingStock = recipeMissing(recipe, stock);
  const abv = estimateDemoAbv(recipe);
  const high = abv !== undefined && abv >= 20;
  const label = allowMissingOrder
    ? t("预点单", "Preorder")
    : t("点单", "Order");
  return (
    <article
      className={`${styles.recipe}${featured ? ` ${styles.featured}` : ""}`}
    >
      <div className={styles.recipeHeader}>
        <AssetTemplate
          kind="cocktail"
          className={featured ? styles.featureArt : styles.art}
        />
        <div>
          <h2>{recipe[`name_${language}`]}</h2>
          <p>
            {flavorNames[recipe.flavor][language]}{" "}
            {recipe.zeroVerified && (
              <> · {t("无酒精示例", "Zero-style sample")}</>
            )}
          </p>
          {high && (
            <p className={styles.unavailable}>
              {t("攒劲 · 估算酒精度较高", "High strength · estimated ABV")}{" "}
              {abv.toFixed(1)}% ({t("未计稀释", "before dilution")})
            </p>
          )}
          <p
            className={
              availability === 0 ? styles.unavailable : styles.available
            }
          >
            {statusText(availability, language)}
          </p>
        </div>
      </div>
      {featured && (
        <p>
          {t("示例组合：", "Sample combination: ")}
          {recipe.ingredients
            .map((id) => ingredientName(id, language))
            .join(language === "zh" ? "、" : ", ")}
          {t("。", ". ")}
          {recipe[`method_${language}`]}
        </p>
      )}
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
      <div className={styles.recipeActions}>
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
        {(showOrder || onModify) && (
          <div className={styles.cardControls}>
            {onModify && (
              <button type="button" onClick={onModify}>
                {t("修改原料选择", "Modify selection")}
              </button>
            )}
            {showOrder && (
              <button
                type="button"
                className={styles.order}
                disabled={
                  !onOrder || !recipeCanOrder(availability, allowMissingOrder)
                }
                aria-label={`${label} · ${recipe[`name_${language}`]}`}
                onClick={() => {
                  if (
                    !onOrder ||
                    !recipeCanOrder(availability, allowMissingOrder)
                  )
                    return;
                  try {
                    const error = onOrder(recipe.id);
                    setFeedback(
                      error === null
                        ? {
                            message: t(
                              "已添加本地示例订单，未发送。",
                              "Added local sample order; not sent.",
                            ),
                            error: false,
                          }
                        : { message: error, error: true },
                    );
                  } catch {
                    setFeedback({
                      message: t("无法添加订单。", "Unable to add order."),
                      error: true,
                    });
                  }
                }}
              >
                {similarity !== undefined
                  ? `${label} · ${recipe[`name_${language}`]}`
                  : label}
              </button>
            )}
          </div>
        )}
      </div>
      {feedback && (
        <p
          role="status"
          className={feedback.error ? styles.unavailable : styles.available}
        >
          {feedback.message}
        </p>
      )}
    </article>
  );
}
export function CatalogPage({
  language,
  mode,
  stock,
  onOrder,
  allowMissingOrder = false,
  history,
  onHistoryChange,
}: {
  language: DemoLanguage;
  mode: "menu" | "mix" | "taste";
  stock: DemoStock;
  onOrder?: OrderHandler;
  allowMissingOrder?: boolean;
  history?: readonly DiyHistoryEntry[];
  onHistoryChange?: (history: readonly DiyHistoryEntry[]) => void;
}) {
  const t = (zh: string, en: string) => (language === "zh" ? zh : en);
  const [query, setQuery] = useState("");
  const [zeroOnly, setZeroOnly] = useState(false);
  const [base, setBase] = useState<BaseFilter | "">("");
  const [availability, setAvailability] = useState<AvailabilityFilter | "">("");
  const [tasteEnabled, setTasteEnabled] = useState(mode === "taste");
  const [flavor, setFlavor] = useState<Flavor | "">("");
  const [selected, setSelected] = useState<readonly string[]>([]);
  const [showMatch, setShowMatch] = useState(false);
  const [localHistory, setLocalHistory] = useState<readonly DiyHistoryEntry[]>(
    [],
  );
  const [ideaName, setIdeaName] = useState("");
  const [ideaNote, setIdeaNote] = useState("");
  const [draft, setDraft] = useState<{
    name: string;
    note: string;
    ids: readonly string[];
  } | null>(null);
  const historyRows = history ?? localHistory;
  const ranked = rankDemoRecipes(stock, {
    query,
    zeroOnly,
    ...(tasteEnabled && flavor ? { flavor } : {}),
    ...(base ? { base } : {}),
    ...(availability ? { availability } : {}),
  });
  const matched = matchDemoRecipes(selected, stock);
  const isMix = mode === "mix";
  const showResults =
    showMatch && matched.kind !== "empty" && matched.kind !== "invalid";
  function reveal() {
    const next = appendDiyHistory(historyRows, selected, stock);
    if (next === historyRows) return;
    if (history === undefined) setLocalHistory(next);
    onHistoryChange?.(next);
    setShowMatch(true);
  }
  function resetResult() {
    setShowMatch(false);
    setDraft(null);
  }
  return (
    <section className={styles.catalog}>
      <div className={styles.heading}>
        <h1 className={shell.pageTitle} id="page-heading" tabIndex={-1}>
          {isMix ? "DIY" : t("酒单", "Menu")}
        </h1>
        {!isMix && (
          <button
            type="button"
            aria-pressed={tasteEnabled}
            className={styles.tasteToggle}
            onClick={() => setTasteEnabled((current) => !current)}
          >
            {t("口味推荐", "Taste")}
          </button>
        )}
      </div>
      <p className={styles.notice}>
        {t(
          "演示模式 · 使用虚拟原料，不访问真实库存、不发送真实点单。",
          "Demo mode · fictional ingredients; no real inventory or real order requests.",
        )}
      </p>
      {isMix ? (
        <>
          {showResults ? (
            <>
              <section className={styles.result} aria-live="polite">
                <div className={styles.resultHeader}>
                  <AssetTemplate kind="shaker" className={styles.art} />
                  <div>
                    <h2>{matchTitle(matched.kind, language)}</h2>
                    <p>
                      {selected
                        .map((id) => ingredientName(id, language))
                        .join(language === "zh" ? "、" : ", ")}
                    </p>
                  </div>
                </div>
                <p>
                  {matched.kind === "exact"
                    ? t(
                        "所选原料与示例配方一致，可查看配方或选择示例点单。",
                        "Selection matches a sample recipe. View the recipe or choose a sample order.",
                      )
                    : matched.kind === "near"
                      ? t(
                          "配方仅相近，非所选组合。点单将使用下面明确标注的示例配方。",
                          "These recipes are similar, not your selected mixture. Ordering uses the explicitly named sample below.",
                        )
                      : t(
                          "没有已验证配方。这不是实际饮品，无法安全性保证或点单。",
                          "No verified recipe; not a drink or a safety guarantee and cannot be ordered.",
                        )}
                </p>
                {matched.matches[0] ? (
                  <RecipeCard
                    key={`${matched.matches[0].recipe.id}-${selected.join("_")}`}
                    recipe={matched.matches[0].recipe}
                    availability={matched.matches[0].availability}
                    stock={stock}
                    language={language}
                    similarity={matched.matches[0].similarity}
                    missing={matched.matches[0].missing}
                    extra={matched.matches[0].extra}
                    onOrder={onOrder}
                    allowMissingOrder={allowMissingOrder}
                    showOrder={matched.kind !== "unknown"}
                    featured
                    onModify={resetResult}
                  />
                ) : (
                  <button type="button" onClick={resetResult}>
                    {t("修改原料选择", "Modify selection")}
                  </button>
                )}
                {matched.matches.length > 1 && (
                  <details className={styles.suggestion}>
                    <summary>
                      {t("其他相近参考", "More matching references")} (
                      {matched.matches.length - 1})
                    </summary>
                    <div className={styles.list}>
                      {matched.matches.slice(1).map((m) => (
                        <RecipeCard
                          key={`${m.recipe.id}-${selected.join("_")}`}
                          recipe={m.recipe}
                          availability={m.availability}
                          stock={stock}
                          language={language}
                          similarity={m.similarity}
                          missing={m.missing}
                          extra={m.extra}
                          onOrder={onOrder}
                          allowMissingOrder={allowMissingOrder}
                          showOrder={matched.kind !== "unknown"}
                        />
                      ))}
                    </div>
                  </details>
                )}
              </section>
              <details className={styles.suggestion}>
                <summary>{t("投稿草稿", "Suggestion draft")}</summary>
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
                  <button type="submit">
                    {t("预览草稿", "Preview draft")}
                  </button>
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
              </details>
            </>
          ) : (
            <>
              <div className={styles.resultHeader}>
                <AssetTemplate kind="shaker" className={styles.art} />
                <p>
                  {t(
                    "选择任意示例原料（包括无库存原料），查看配方匹配。无需输入比例。",
                    "Choose any sample ingredients, including out-of-stock ones. No quantities needed.",
                  )}
                </p>
              </div>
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
                      resetResult();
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
                  onClick={reveal}
                >
                  {t("匹配配方", "Match recipes")} ({selected.length})
                </button>
                <button
                  type="button"
                  disabled={!selected.length}
                  onClick={() => {
                    setSelected([]);
                    resetResult();
                  }}
                >
                  {t("清空", "Clear")}
                </button>
              </div>
            </>
          )}
          <section
            className={styles.history}
            aria-label={t("混合记录", "Mix history")}
          >
            <h2>{t("混合记录", "Mix history")}</h2>
            {!historyRows.length ? (
              <p className={styles.notice}>
                {t("尚无记录。", "No mixes yet.")}
              </p>
            ) : (
              <ul>
                {historyRows.slice(0, 20).map((entry) => (
                  <li key={entry.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelected([...entry.ingredientIds]);
                        setDraft(null);
                        setShowMatch(true);
                      }}
                    >
                      <strong>{matchTitle(entry.kind, language)}</strong>
                      <span>
                        {entry.ingredientIds
                          .map((id) => ingredientName(id, language))
                          .join(", ")}
                      </span>
                      <span>
                        {entry.recipeIds
                          .map(
                            (id) =>
                              demoRecipes.find((recipe) => recipe.id === id)?.[
                                `name_${language}`
                              ] ?? id,
                          )
                          .join(", ")}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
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
          <div className={styles.filters}>
            <label className={styles.field}>
              {t("基酒 / 类别", "Base / category")}
              <select
                value={base}
                onChange={(event) =>
                  setBase(event.target.value as BaseFilter | "")
                }
              >
                <option value="">{t("全部", "All")}</option>
                <option value="spirit">{t("有基酒", "Spirit base")}</option>
                <option value="none">{t("无基酒", "No spirit base")}</option>
                {(["rum", "gin", "vodka", "whiskey"] as const).map((id) => (
                  <option key={id} value={id}>
                    {ingredientName(id, language)}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              {t("库存", "Stock")}
              <select
                value={availability}
                onChange={(event) =>
                  setAvailability(event.target.value as AvailabilityFilter | "")
                }
              >
                <option value="">{t("全部", "All")}</option>
                <option value="craftable">{t("可制作", "Craftable")}</option>
                <option value="full">{t("充足", "Available")}</option>
                <option value="low">{t("偏少", "Low")}</option>
                <option value="out">{t("缺货", "Unavailable")}</option>
              </select>
            </label>
          </div>
          {tasteEnabled && (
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
          {tasteEnabled && (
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
                onOrder={onOrder}
                allowMissingOrder={allowMissingOrder}
                {...(tasteEnabled ? { score: result.score } : {})}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
