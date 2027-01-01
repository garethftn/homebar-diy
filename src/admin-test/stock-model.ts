export type StockStatus = "full" | "low" | "out";
export const stockStates: readonly StockStatus[] = ["full", "low", "out"];

export type StockRow = {
  id: string;
  name_zh: string;
  name_en: string;
  brand: string | null;
  category: string;
  stock_status: StockStatus;
  revision: number;
  updated_at: string;
};
export function parseStockRows(data: unknown): StockRow[] {
  if (!Array.isArray(data) || data.length > 100) throw Error("INVALID_DATA");
  return data.map((x: unknown) => {
    if (!x || typeof x !== "object") throw Error("INVALID_DATA");
    const r = x as Record<string, unknown>;
    if (
      typeof r.id !== "string" ||
      !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(r.id) ||
      typeof r.name_zh !== "string" ||
      typeof r.name_en !== "string" ||
      (r.brand !== null && typeof r.brand !== "string") ||
      typeof r.category !== "string" ||
      !stockStates.includes(r.stock_status as StockStatus) ||
      typeof r.revision !== "number" ||
      !Number.isSafeInteger(r.revision) ||
      r.revision < 1 ||
      typeof r.updated_at !== "string" ||
      !Number.isFinite(Date.parse(r.updated_at))
    )
      throw Error("INVALID_DATA");
    return {
      id: r.id,
      name_zh: r.name_zh,
      name_en: r.name_en,
      brand: r.brand,
      category: r.category,
      stock_status: r.stock_status as StockStatus,
      revision: r.revision,
      updated_at: r.updated_at,
    };
  });
}
export function searchStock(
  rows: readonly StockRow[],
  query: string,
  restock: boolean,
) {
  const q = query.trim().toLocaleLowerCase();
  return rows.filter(
    (r) =>
      (!restock || r.stock_status !== "full") &&
      [r.name_zh, r.name_en, r.brand, r.category].some((v) =>
        v?.toLocaleLowerCase().includes(q),
      ),
  );
}
