import { stockStates, type StockStatus } from "./stock-model";
export const categories = [
  "spirit",
  "liqueur",
  "fortified_wine",
  "bitters",
  "mixer",
  "juice",
  "syrup",
  "fresh",
  "dairy",
  "nonalcoholic_spirit",
  "garnish",
  "other",
] as const;
export const units = ["bottle", "ml", "g", "piece"] as const;
export type Intake = {
  p_id: string;
  p_slug: string;
  p_type_zh: string;
  p_type_en: string;
  p_category: string;
  p_base_unit: string;
  p_name_zh: string;
  p_name_en: string;
  p_brand: string | null;
  p_quantity: number;
  p_unit: (typeof units)[number];
  p_package_ml: number | null;
  p_status: StockStatus;
};
export function validIntake(p: Intake) {
  const name = (s: string) => s.trim().length > 0 && s.trim().length <= 120;
  return (
    /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(p.p_id) &&
    /^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.p_slug) &&
    p.p_slug.length <= 100 &&
    [p.p_type_zh, p.p_type_en, p.p_name_zh, p.p_name_en].every(name) &&
    (p.p_brand === null || name(p.p_brand)) &&
    categories.some((c) => c === p.p_category) &&
    ["ml", "g", "piece", "leaf", "dash", "drop", "pinch"].includes(
      p.p_base_unit,
    ) &&
    units.includes(p.p_unit) &&
    stockStates.includes(p.p_status) &&
    Number.isFinite(p.p_quantity) &&
    p.p_quantity > 0 &&
    p.p_quantity <= 1000000 &&
    Number(p.p_quantity.toFixed(3)) === p.p_quantity &&
    (!["bottle", "piece"].includes(p.p_unit) ||
      Number.isInteger(p.p_quantity)) &&
    (p.p_package_ml === null ||
      (p.p_unit === "bottle" &&
        Number.isInteger(p.p_package_ml) &&
        p.p_package_ml >= 1 &&
        p.p_package_ml <= 100000))
  );
}
