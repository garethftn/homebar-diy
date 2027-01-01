import { validIntake, type Intake } from "./intake-model";
import { parseStockRows, type StockRow } from "./stock-model";
import { stockStates, type StockStatus } from "./stock-model";
import type { LoginState } from "../auth-test/identity-login";

export type StockService = {
  create?(input: Intake): Promise<string>;
  eligible(): Promise<boolean>;
  list(after?: string | null): Promise<StockRow[]>;
  update(row: StockRow, grade: StockStatus): Promise<StockRow>;
};
export type Identity = {
  getState(): LoginState;
  subscribe(listener: () => void): () => void;
  login(): Promise<void>;
  logout(): Promise<void>;
};
export type StockState = {
  phase: "locked" | "checking" | "denied" | "ready" | "saving" | "error";
  rows: readonly StockRow[];
  more: boolean;
  message:
    "" | "saved" | "created" | "conflict" | "unconfirmed" | "unavailable";
};
const blank = (
  phase: StockState["phase"],
  message: StockState["message"] = "",
): StockState => ({ phase, rows: [], more: false, message });

// Identity is necessary, never sufficient. Only a separate server eligibility
// check and server-authorized RPCs may unlock stock. No optimistic mutations.
export function createAdminWorkspace(
  identity: Identity,
  getService: () => StockService,
  canRead: () => boolean = () => true,
) {
  let state = blank("locked");
  let epoch = 0;
  let busy = false;
  let stopped = false;
  const listeners = new Set<() => void>();
  function publish(next: StockState) {
    state = next;
    for (const listener of listeners) listener();
  }
  function clear(
    phase: StockState["phase"],
    message: StockState["message"] = "",
  ) {
    ++epoch;
    busy = false;
    publish(blank(phase, message));
  }
  function current(token: number) {
    return (
      !stopped &&
      token === epoch &&
      identity.getState() === "verified" &&
      canRead()
    );
  }
  function fail(error: unknown, token: number, uncertain = false) {
    if (!current(token)) return;
    const code = error instanceof Error ? error.message : "";
    clear(
      code === "ADMIN_REQUIRED" ? "denied" : "error",
      code === "ADMIN_REQUIRED"
        ? ""
        : code === "STOCK_CONFLICT"
          ? "conflict"
          : uncertain
            ? "unconfirmed"
            : "unavailable",
    );
  }
  async function load(append = false) {
    if (
      stopped ||
      !canRead() ||
      busy ||
      identity.getState() !== "verified" ||
      (append && (state.phase !== "ready" || !state.more))
    )
      return;
    const previous = append ? state.rows : [];
    const after = previous.at(-1)?.id ?? null;
    const token = ++epoch;
    busy = true;
    publish(blank("checking"));
    try {
      const service = getService();
      const permitted = await service.eligible();
      if (!current(token)) return;
      if (!permitted) {
        clear("denied");
        return;
      }
      const page = parseStockRows(await service.list(after));
      if (!current(token)) return;
      let last = after;
      for (const item of page) {
        if (last !== null && item.id.toLowerCase() <= last.toLowerCase())
          throw Error("INVALID_PAGE");
        last = item.id;
      }
      publish({
        phase: "ready",
        rows: [...previous, ...page],
        more: page.length === 100,
        message: "",
      });
    } catch (error) {
      fail(error, token);
    } finally {
      if (current(token)) busy = false;
    }
  }
  async function update(id: string, grade: StockStatus) {
    if (
      stopped ||
      !canRead() ||
      busy ||
      identity.getState() !== "verified" ||
      state.phase !== "ready" ||
      !stockStates.includes(grade)
    )
      return;
    const row = state.rows.find((item) => item.id === id);
    if (!row || row.stock_status === grade) return;
    const previous = state;
    const token = ++epoch;
    busy = true;
    publish({ ...previous, phase: "saving", message: "" });
    try {
      const service = getService();
      const permitted = await service.eligible();
      if (!current(token)) return;
      if (!permitted) {
        clear("denied");
        return;
      }
      const [confirmed] = parseStockRows([await service.update(row, grade)]);
      if (!current(token)) return;
      if (
        !confirmed ||
        confirmed.id !== row.id ||
        confirmed.revision !== row.revision + 1 ||
        confirmed.stock_status !== grade
      )
        throw Error("INVALID_RECEIPT");
      publish({
        ...previous,
        rows: previous.rows.map((item) => (item.id === id ? confirmed : item)),
        message: "saved",
      });
    } catch (error) {
      fail(error, token, true);
    } finally {
      if (current(token)) busy = false;
    }
  }
  async function create(input: Intake) {
    if (
      stopped ||
      !canRead() ||
      busy ||
      identity.getState() !== "verified" ||
      state.phase !== "ready" ||
      !validIntake(input)
    )
      return false;
    const previous = state;
    const token = ++epoch;
    busy = true;
    publish({ ...previous, phase: "saving", message: "" });
    try {
      const service = getService();
      const permitted = await service.eligible();
      if (!current(token)) return false;
      if (!permitted) {
        clear("denied");
        return false;
      }
      if (!service.create || (await service.create(input)) !== input.p_id)
        throw Error("INVALID_RECEIPT");
      if (!current(token)) return false;
      const permittedAgain = await service.eligible();
      if (!current(token)) return false;
      if (!permittedAgain) {
        clear("denied");
        return false;
      }
      const page = parseStockRows(await service.list(null));
      if (!current(token)) return false;
      for (let index = 1; index < page.length; index++)
        if (page[index]!.id.toLowerCase() <= page[index - 1]!.id.toLowerCase())
          throw Error("INVALID_PAGE");
      if (!page.some((r) => r.id === input.p_id) && page.length < 100)
        throw Error("INVALID_RECEIPT");
      publish({
        phase: "ready",
        rows: page,
        more: page.length === 100,
        message: "created",
      });
      return true;
    } catch (error) {
      fail(error, token, true);
      return false;
    } finally {
      if (current(token)) busy = false;
    }
  }
  function sync() {
    if (identity.getState() !== "verified") clear("locked");
    else if (state.phase === "locked") void load();
  }
  const unsubscribe = identity.subscribe(sync);
  sync();
  return {
    getState: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    refresh: () => load(),
    loadMore: () => load(true),
    update,
    create,
    lock: () => clear("locked"),
    dispose() {
      stopped = true;
      unsubscribe();
      clear("locked");
      listeners.clear();
    },
  };
}
