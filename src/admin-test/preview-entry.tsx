import { createRoot } from "react-dom/client";
import { AdminStock } from "./AdminStock";
import {
  createAdminWorkspace,
  type Identity,
  type StockService,
} from "./admin-workspace";
import type { LoginState } from "../auth-test/identity-login";
import type { StockRow } from "./stock-model";
import "../styles/tokens.css";
// Local-only fixture, no OAuth SDK, credentials, data storage or API calls.
let state: LoginState = "ready";
let rows: StockRow[] = [];
const listeners = new Set<() => void>();
const set = (next: LoginState) => {
  state = next;
  listeners.forEach((l) => l());
};
const identity: Identity = {
  getState: () => state,
  subscribe: (l) => {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  async login() {
    set("verified");
  },
  async logout() {
    rows = [];
    set("signed_out");
  },
};
const allowed = () => state === "verified";
const service: StockService = {
  async eligible() {
    return allowed();
  },
  async list(after) {
    if (!allowed()) throw Error("ADMIN_REQUIRED");
    return rows
      .filter((r) => !after || r.id > after)
      .sort((a, b) => a.id.localeCompare(b.id))
      .slice(0, 100);
  },
  async create(p) {
    if (!allowed()) throw Error("ADMIN_REQUIRED");
    if (rows.some((r) => r.id === p.p_id)) throw Error("STOCK_CONFLICT");
    rows.push({
      id: p.p_id,
      name_zh: p.p_name_zh,
      name_en: p.p_name_en,
      brand: p.p_brand,
      category: p.p_category,
      stock_status: p.p_status,
      revision: 1,
      updated_at: new Date().toISOString(),
      recorded_quantity: p.p_quantity,
      recorded_unit: p.p_unit,
      package_ml: p.p_package_ml,
    });
    return p.p_id;
  },
  async update(row, grade) {
    if (!allowed()) throw Error("ADMIN_REQUIRED");
    const saved = {
      ...row,
      stock_status: grade,
      revision: row.revision + 1,
      updated_at: new Date().toISOString(),
    };
    rows = rows.map((r) => (r.id === row.id ? saved : r));
    return saved;
  },
};
const workspace = createAdminWorkspace(identity, () => service);
createRoot(document.getElementById("root")!).render(
  <AdminStock controller={{ identity, workspace }} preview />,
);
