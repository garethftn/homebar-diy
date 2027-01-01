import { useState } from "react";
import { templates } from "./intake-templates";
import { categories, units, validIntake, type Intake } from "./intake-model";
import { stockStates, type StockStatus } from "./stock-model";
import styles from "./Inventory.module.css";

const categoriesZh = [
  "基酒",
  "力娇酒",
  "加强葡萄酒",
  "苦精",
  "软饮",
  "果汁",
  "糖浆",
  "新鲜原料",
  "乳制品",
  "无酒精基酒",
  "装饰",
  "其他",
];
const unitZh = { bottle: "瓶", ml: "毫升", g: "克", piece: "个" };
export function IntakeForm({
  zh,
  busy,
  save,
  cancel,
}: {
  zh: boolean;
  busy: boolean;
  save: (input: Intake) => Promise<boolean>;
  cancel: () => void;
}) {
  const t = (a: string, b: string) => (zh ? a : b);
  const [id] = useState(() => crypto.randomUUID());
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("all");
  const [selected, setSelected] = useState("");
  const [custom, setCustom] = useState(false);
  const [typeName, setTypeName] = useState("");
  const [category, setCategory] = useState<string>("other");
  const [base, setBase] = useState("ml");
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unit, setUnit] = useState<Intake["p_unit"]>("bottle");
  const [capacity, setCapacity] = useState("");
  const [status, setStatus] = useState<StockStatus>("full");
  const template = templates.find((x) => x.slug === selected);
  const draft: Intake = {
    p_id: id,
    p_slug: custom ? "custom" : selected,
    p_type_zh: custom ? typeName.trim() : (template?.zh ?? ""),
    p_type_en: custom ? typeName.trim() : (template?.en ?? ""),
    p_category: custom ? category : (template?.category ?? ""),
    p_base_unit: custom ? base : (template?.unit ?? ""),
    p_name_zh:
      name.trim() || (!custom ? (template?.zh ?? "") : typeName.trim()),
    p_name_en:
      name.trim() || (!custom ? (template?.en ?? "") : typeName.trim()),
    p_brand: brand.trim() || null,
    p_quantity: quantity.trim() ? Number(quantity) : NaN,
    p_unit: unit,
    p_package_ml:
      unit === "bottle" && capacity.trim() ? Number(capacity) : null,
    p_status: status,
  };
  const matches = templates.filter(
    (x) =>
      (group === "all" ||
        (group === "soft"
          ? ["mixer", "juice", "dairy", "nonalcoholic_spirit"].includes(
              x.category,
            )
          : group === "other"
            ? ![
                "spirit",
                "liqueur",
                "mixer",
                "juice",
                "dairy",
                "nonalcoholic_spirit",
              ].includes(x.category)
            : x.category === group)) &&
      [x.zh, x.en, x.category].some((v) =>
        v.toLowerCase().includes(query.trim().toLowerCase()),
      ),
  );
  return (
    <form
      className={styles.intake}
      onSubmit={(e) => {
        e.preventDefault();
        if (!busy && validIntake(draft)) void save(draft);
      }}
    >
      <h2>{t("新增商品", "Add stock item")}</h2>
      <fieldset disabled={busy}>
        <legend>{t("原料类型", "Ingredient type")}</legend>
        <div
          className={styles.filters}
          aria-label={t("模板分类", "Template categories")}
        >
          {["all", "spirit", "liqueur", "soft", "other"].map((g, i) => (
            <button
              type="button"
              key={g}
              aria-pressed={group === g}
              onClick={() => setGroup(g)}
            >
              {zh
                ? ["全部", "基酒", "力娇酒", "软饮", "其他"][i]
                : ["All", "Spirits", "Liqueurs", "Mixers", "Other"][i]}
            </button>
          ))}
        </div>
        <label>
          {t("搜索常用模板", "Search common templates")}
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.currentTarget.value)}
          />
        </label>
        <label>
          {t("选择模板", "Choose template")}
          <select
            value={custom ? "" : selected}
            onChange={(e) => {
              setSelected(e.currentTarget.value);
              setCustom(false);
              setName("");
              const next = templates.find(
                (x) => x.slug === e.currentTarget.value,
              );
              setUnit(
                next?.unit === "g"
                  ? "g"
                  : next?.unit === "piece" || next?.unit === "leaf"
                    ? "piece"
                    : "bottle",
              );
              setCapacity("");
            }}
          >
            <option value="">{t("选择原料", "Select ingredient")}</option>
            {(template && !matches.includes(template)
              ? [template, ...matches]
              : matches
            ).map((x) => (
              <option key={x.slug} value={x.slug}>
                {zh ? x.zh : x.en}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className={styles.reset}
          onClick={() => {
            setCustom(!custom);
            setSelected("");
            setName("");
          }}
        >
          {custom
            ? t("返回模板", "Use template")
            : t("＋ 自定义原料类型", "＋ Custom ingredient type")}
        </button>
        {custom && (
          <>
            <label>
              {t("原料名称", "Ingredient name")}
              <input
                maxLength={120}
                required
                value={typeName}
                onChange={(e) => setTypeName(e.currentTarget.value)}
              />
            </label>
            <label>
              {t("类别", "Category")}
              <select
                value={category}
                onChange={(e) => setCategory(e.currentTarget.value)}
              >
                {categories.map((c, i) => (
                  <option key={c} value={c}>
                    {zh ? categoriesZh[i] : c}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t("配方计量单位", "Recipe unit")}
              <select
                value={base}
                onChange={(e) => setBase(e.currentTarget.value)}
              >
                {["ml", "g", "piece", "leaf", "dash", "drop", "pinch"].map(
                  (u) => (
                    <option key={u}>{u}</option>
                  ),
                )}
              </select>
            </label>
          </>
        )}
        {(template || custom) && (
          <>
            <label>
              {t("商品名称（可选）", "Product name (optional)")}
              <input
                maxLength={120}
                placeholder={
                  custom ? typeName : zh ? template?.zh : template?.en
                }
                value={name}
                onChange={(e) => setName(e.currentTarget.value)}
              />
            </label>
            <label>
              {t("品牌（可选）", "Brand (optional)")}
              <input
                maxLength={120}
                value={brand}
                onChange={(e) => setBrand(e.currentTarget.value)}
              />
            </label>
            <div className={styles.intakePair}>
              <label>
                {t("录入数量", "Recorded quantity")}
                <input
                  required
                  type="number"
                  min={unit === "bottle" || unit === "piece" ? 1 : 0.001}
                  max={1000000}
                  step={unit === "bottle" || unit === "piece" ? 1 : 0.001}
                  value={quantity}
                  onChange={(e) => setQuantity(e.currentTarget.value)}
                />
              </label>
              <label>
                {t("单位", "Unit")}
                <select
                  value={unit}
                  onChange={(e) => {
                    setUnit(e.currentTarget.value as Intake["p_unit"]);
                    setCapacity("");
                  }}
                >
                  {units.map((u) => (
                    <option key={u} value={u}>
                      {zh ? unitZh[u] : u}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {unit === "bottle" && (
              <label>
                {t("每瓶容量 ml（可选）", "Volume per bottle ml (optional)")}
                <input
                  type="number"
                  min={1}
                  max={100000}
                  step={1}
                  value={capacity}
                  onChange={(e) => setCapacity(e.currentTarget.value)}
                />
              </label>
            )}
            <label>
              {t("库存状态", "Stock status")}
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.currentTarget.value as StockStatus)
                }
              >
                {stockStates.map((s, i) => (
                  <option key={s} value={s}>
                    {zh ? ["充足", "少量", "无货"][i] : s}
                  </option>
                ))}
              </select>
            </label>
            <p className={styles.notice}>
              {t(
                "数量是录入记录，不代表实时剩余量。",
                "Recorded amount is not a live remaining balance.",
              )}
            </p>
          </>
        )}
        <div className={styles.filters}>
          <button type="button" onClick={cancel}>
            {t("取消", "Cancel")}
          </button>
          <button
            className={styles.addButton}
            type="submit"
            disabled={!validIntake(draft) || busy}
          >
            {t("保存商品", "Save item")}
          </button>
        </div>
      </fieldset>
    </form>
  );
}
