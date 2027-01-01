import { validIntake, type Intake } from "./intake-model";
import { createOAuthClient } from "../auth-test/oauth-flow";
import { stockStates, type StockStatus } from "./stock-model";

import { parseStockRows, type StockRow } from "./stock-model";
export { parseStockRows, searchStock, type StockRow } from "./stock-model";

// Runtime service for the separate authorized stock release only.
export function createAdminStockService(
  url: unknown,
  key: unknown,
  redirect: URL,
  storage: Storage,
) {
  const auth = createOAuthClient(url, key, redirect, storage);
  const rpc = auth.client.schema("homebar_client");
  async function eligible() {
    if (!(await auth.verifiedGithubSignIn())) return false;
    const { data, error } = await rpc.rpc("inventory_admin_eligibility");
    if (error) {
      if (error.code === "42501") return false;
      throw Error("READ_FAILED");
    }
    return data === true;
  }
  return {
    identity: {
      login: auth.login,
      exchange: auth.exchange,
      verifiedGithubSignIn: auth.verifiedGithubSignIn,
      logout: auth.logout,
    },
    watch: (onChange: (event: "signed_out" | "recheck") => void) => {
      const { data } = auth.client.auth.onAuthStateChange((event) => {
        // Synchronous notification only; no SDK/network call inside its callback.
        if (event === "SIGNED_OUT") onChange("signed_out");
        if (event === "USER_UPDATED" || event === "SIGNED_IN")
          onChange("recheck");
      });
      return () => data.subscription.unsubscribe();
    },
    eligible,
    async list(after: string | null = null) {
      const { data, error } = await rpc.rpc("admin_inventory_list_v2", {
        p_after: after,
        p_limit: 100,
      });
      if (error)
        throw Error(error.code === "42501" ? "ADMIN_REQUIRED" : "READ_FAILED");
      return parseStockRows(data);
    },
    async create(input: Intake) {
      if (!validIntake(input)) throw Error("INVALID_INPUT");
      const { data, error } = await rpc.rpc("admin_create_inventory", input);
      if (error)
        throw Error(
          error.code === "42501"
            ? "ADMIN_REQUIRED"
            : error.code === "40001"
              ? "STOCK_CONFLICT"
              : "SAVE_FAILED",
        );
      if (data !== input.p_id) throw Error("SAVE_FAILED");
      return data as string;
    },
    async update(row: StockRow, status: StockStatus) {
      if (!stockStates.includes(status)) throw Error("INVALID_INPUT");
      const { data, error } = await rpc.rpc("admin_set_inventory_stock", {
        p_id: row.id,
        p_revision: row.revision,
        p_status: status,
      });
      if (error)
        throw Error(
          error.code === "40001"
            ? "STOCK_CONFLICT"
            : error.code === "42501"
              ? "ADMIN_REQUIRED"
              : "SAVE_FAILED",
        );
      if (!Array.isArray(data) || data.length !== 1) throw Error("SAVE_FAILED");
      const receipt: unknown = data[0];
      if (!receipt || typeof receipt !== "object") throw Error("SAVE_FAILED");
      const r = receipt as Record<string, unknown>;
      const confirmed = parseStockRows([
        {
          ...row,
          id: r.id,
          stock_status: r.stock_status,
          revision: r.revision,
          updated_at: r.updated_at,
        },
      ])[0];
      if (
        !confirmed ||
        confirmed.id !== row.id ||
        confirmed.stock_status !== status ||
        confirmed.revision !== row.revision + 1
      )
        throw Error("SAVE_FAILED");
      return confirmed;
    },
  };
}
