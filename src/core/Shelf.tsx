import { useState, type ReactNode } from "react";
import { AssetTemplate } from "../app/AssetTemplate";
import shell from "../app/App.module.css";
import styles from "../admin-test/Inventory.module.css";
import { stockStates, type StockStatus } from "../admin-test/stock-model";

export type ShelfIngredient = {
  id: string;
  name_zh: string;
  name_en: string;
  category?: string;
};
export type ShelfStock = Readonly<Record<string, StockStatus>>;
export type ShelfRow = ShelfIngredient & {
  status: StockStatus;
  brand?: string | null;
};
export type ShelfLanguage = "zh" | "en";
export const shelfLabels = (language: ShelfLanguage) =>
  language === "zh"
    ? { full: "充足", low: "少量", out: "无货" }
    : { full: "Full", low: "Low", out: "Out" };

const categories = ["all", "spirit", "liqueur", "soft", "other"] as const;
type Category = (typeof categories)[number];
function categoryOf(category?: string): Category {
  if (category === "spirit" || category === "liqueur") return category;
  if (
    category &&
    ["mixer", "juice", "dairy", "nonalcoholic_spirit", "soft", "tea"].includes(
      category,
    )
  )
    return "soft";
  return "other";
}

// Only the common projection is required. Private details/controls are supplied by
// the server-authorized administrator entry, never by the public demo route.
export function ShelfView({
  language,
  rows,
  headingAction,
  notice,
  toolbar,
  detail,
  controls,
  footer,
}: {
  language: ShelfLanguage;
  rows: readonly ShelfRow[];
  headingAction?: ReactNode;
  notice?: ReactNode;
  toolbar?: ReactNode;
  detail?: (id: string) => ReactNode;
  controls?: ((id: string) => ReactNode) | undefined;
  footer?: ReactNode;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("all");
  const [restock, setRestock] = useState(false);
  const zh = language === "zh";
  const t = (a: string, b: string) => (zh ? a : b);
  const labels = shelfLabels(language);
  const normalized = query.trim().toLocaleLowerCase();
  const filtered = rows.filter(
    (r) =>
      (category === "all" || categoryOf(r.category) === category) &&
      (!restock || r.status !== "full") &&
      [r.name_zh, r.name_en, r.brand].some((v) =>
        v?.toLocaleLowerCase().includes(normalized),
      ),
  );
  return (
    <>
      <div className={styles.shelfHeading}>
        <h1 className={shell.pageTitle} id="page-heading" tabIndex={-1}>
          {t("我的酒架", "My shelf")}
        </h1>
        {headingAction}
      </div>
      {notice}
      <div className={styles.summary}>
        {stockStates.map((status) => (
          <div key={status}>
            <strong>{rows.filter((r) => r.status === status).length}</strong>
            <span>{labels[status]}</span>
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
      <div className={styles.filters} aria-label={t("商品分类", "Categories")}>
        {categories.map((c, i) => (
          <button
            key={c}
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
          >
            {zh
              ? ["全部", "基酒", "力娇酒", "软饮", "其他"][i]
              : ["All", "Spirits", "Liqueurs", "Mixers", "Other"][i]}
          </button>
        ))}
      </div>
      <div className={styles.filters}>
        <button aria-pressed={restock} onClick={() => setRestock(!restock)}>
          {t("仅需补货", "Restock only")}
        </button>
        {toolbar}
      </div>
      <ul className={styles.list}>
        {filtered.map((row) => (
          <li key={row.id}>
            <div className={styles.itemHead}>
              <AssetTemplate
                kind={
                  categoryOf(row.category) === "other" ? "ingredient" : "bottle"
                }
                className={styles.icon}
              />
              <div className={styles.itemName}>
                <strong>{zh ? row.name_zh : row.name_en}</strong>
                {row.brand && <small>{row.brand}</small>}
                {detail?.(row.id)}
              </div>
              <span className={styles.stockBadge} data-status={row.status}>
                {labels[row.status]}
              </span>
            </div>
            {controls?.(row.id)}
          </li>
        ))}
      </ul>
      {filtered.length === 0 && (
        <p role="status">
          {t("没有库存记录或匹配项。", "No stock records or matches.")}
        </p>
      )}
      {footer}
    </>
  );
}

export function StockGradeButtons({
  language,
  name,
  status,
  busy,
  change,
}: {
  language: ShelfLanguage;
  name: string;
  status: StockStatus;
  busy?: boolean;
  change: (status: StockStatus) => void;
}) {
  const labels = shelfLabels(language);
  return (
    <div className={styles.grade} role="group" aria-label={name}>
      {stockStates.map((s) => (
        <button
          key={s}
          disabled={busy || status === s}
          aria-pressed={status === s}
          data-status={s}
          onClick={() => change(s)}
        >
          {labels[s]}
        </button>
      ))}
    </div>
  );
}

export function ShelfPage({
  language,
  ingredients,
  stock,
  onStockChange,
}: {
  language: ShelfLanguage;
  ingredients: readonly ShelfIngredient[];
  stock: ShelfStock;
  onStockChange?: (id: string, status: StockStatus) => void;
}) {
  const [demoEditing, setDemoEditing] = useState(false);
  const zh = language === "zh";
  return (
    <ShelfView
      language={language}
      rows={ingredients.map((i) => ({
        id: i.id,
        name_zh: i.name_zh,
        name_en: i.name_en,
        ...(i.category ? { category: i.category } : {}),
        status: stock[i.id] ?? "out",
      }))}
      notice={
        <p className={styles.notice}>
          {zh
            ? "演示库存 · 不代表真实库存，修改仅在本次预览中有效。"
            : "Demo inventory · not actual stock; changes only affect this preview."}
        </p>
      }
      toolbar={
        onStockChange && (
          <button
            aria-pressed={demoEditing}
            onClick={() => setDemoEditing(!demoEditing)}
          >
            {demoEditing
              ? zh
                ? "结束演示修改"
                : "Finish demo edits"
              : zh
                ? "修改演示库存"
                : "Change demo stock"}
          </button>
        )
      }
      controls={
        demoEditing && onStockChange
          ? (id) => (
              <StockGradeButtons
                language={language}
                name={
                  ingredients.find((i) => i.id === id)?.[
                    zh ? "name_zh" : "name_en"
                  ] ?? id
                }
                status={stock[id] ?? "out"}
                change={(status) => onStockChange(id, status)}
              />
            )
          : undefined
      }
    />
  );
}
