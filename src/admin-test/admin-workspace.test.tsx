import { describe, expect, it, vi } from "vitest";
import {
  createAdminWorkspace,
  type Identity,
  type StockService,
} from "./admin-workspace";
import type { LoginState } from "../auth-test/identity-login";
import type { StockRow } from "./admin-stock";

const row: StockRow = {
  id: "00000000-0000-4000-8000-000000000001",
  name_zh: "样例",
  name_en: "Sample",
  brand: null,
  category: "juice",
  stock_status: "full",
  revision: 1,
  updated_at: "2027-01-01T00:00:00Z",
};
function harness(patch: Partial<StockService> = {}) {
  let state: LoginState = "ready";
  const listeners = new Set<() => void>();
  function set(s: LoginState) {
    state = s;
    listeners.forEach((l) => l());
  }
  const identity: Identity = {
    getState: () => state,
    subscribe(l) {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    async login() {
      set("verified");
    },
    async logout() {
      set("signed_out");
    },
  };
  const service: StockService = {
    eligible: vi.fn(async () => true),
    list: vi.fn(async () => [row]),
    update: vi.fn(async (r, g) => ({
      ...r,
      stock_status: g,
      revision: r.revision + 1,
    })),
    ...patch,
  };
  const factory = vi.fn(() => service);
  const controller = createAdminWorkspace(identity, factory);
  return { identity, service, factory, controller };
}
async function loaded(h: ReturnType<typeof harness>) {
  await h.identity.login();
  await vi.waitFor(() => expect(h.controller.getState().phase).toBe("ready"));
}
function deferred<T>() {
  let resolve!: (v: T) => void;
  const promise = new Promise<T>((r) => {
    resolve = r;
  });
  return { promise, resolve };
}
describe("admin workspace authorization and inventory state", () => {
  it("never constructs a service before verified identity or writes while locked", async () => {
    const h = harness();
    await h.controller.refresh();
    await h.controller.update(row.id, "low");
    expect(h.factory).not.toHaveBeenCalled();
    expect(h.controller.getState().rows).toEqual([]);
  });
  it("denies verified but unlisted identity before any stock read", async () => {
    const h = harness({ eligible: vi.fn(async () => false) });
    await h.identity.login();
    await vi.waitFor(() =>
      expect(h.controller.getState().phase).toBe("denied"),
    );
    expect(h.service.list).not.toHaveBeenCalled();
    await h.controller.update(row.id, "out");
    expect(h.service.update).not.toHaveBeenCalled();
  });
  it("waits for server receipt, serializes writes, does not auto-decrement", async () => {
    const d = deferred<StockRow>();
    const h = harness({ update: vi.fn(() => d.promise) });
    await loaded(h);
    const saving = h.controller.update(row.id, "low");
    await vi.waitFor(() => expect(h.service.update).toHaveBeenCalledTimes(1));
    expect(h.controller.getState().rows[0]?.stock_status).toBe("full");
    await h.controller.update(row.id, "out");
    await h.controller.refresh();
    expect(h.service.update).toHaveBeenCalledTimes(1);
    d.resolve({ ...row, stock_status: "low", revision: 2 });
    await saving;
    expect(h.controller.getState()).toMatchObject({
      phase: "ready",
      message: "saved",
      rows: [{ stock_status: "low", revision: 2 }],
    });
  });
  it.each([
    ["STOCK_CONFLICT", "conflict"],
    ["NETWORK", "unconfirmed"],
    ["ADMIN_REQUIRED", ""],
  ])(
    "handles %s without stale data or automatic retries",
    async (error, message) => {
      const h = harness({
        update: vi.fn(async () => {
          throw Error(error);
        }),
      });
      await loaded(h);
      await h.controller.update(row.id, "out");
      expect(h.controller.getState()).toMatchObject({
        phase: error === "ADMIN_REQUIRED" ? "denied" : "error",
        rows: [],
        message,
      });
      expect(h.service.update).toHaveBeenCalledTimes(1);
      await h.controller.refresh();
      expect(h.controller.getState().phase).toBe("ready");
    },
  );
  it("fails closed if privilege is revoked between reads and writes", async () => {
    let allowed = true;
    const h = harness({ eligible: vi.fn(async () => allowed) });
    await loaded(h);
    allowed = false;
    await h.controller.update(row.id, "low");
    expect(h.service.update).not.toHaveBeenCalled();
    expect(h.controller.getState()).toMatchObject({
      phase: "denied",
      rows: [],
    });
  });
  it("drops late list after logout", async () => {
    const d = deferred<StockRow[]>();
    const h = harness({ list: vi.fn(() => d.promise) });
    await h.identity.login();
    await vi.waitFor(() => expect(h.service.list).toHaveBeenCalled());
    await h.identity.logout();
    d.resolve([row]);
    await Promise.resolve();
    expect(h.controller.getState()).toMatchObject({
      phase: "locked",
      rows: [],
    });
  });
  it("drops late save after logout and re-login", async () => {
    const d = deferred<StockRow>();
    const h = harness({ update: vi.fn(() => d.promise) });
    await loaded(h);
    const saving = h.controller.update(row.id, "out");
    await vi.waitFor(() => expect(h.service.update).toHaveBeenCalled());
    await h.identity.logout();
    expect(h.controller.getState().rows).toEqual([]);
    await loaded(h);
    d.resolve({ ...row, stock_status: "out", revision: 2 });
    await saving;
    expect(h.controller.getState().rows[0]?.stock_status).toBe("full");
  });
  it("rejects malformed, mismatched and stale receipts", async () => {
    const h = harness({
      update: vi.fn(async (): Promise<StockRow> => ({
        ...row,
        stock_status: "low",
      })),
    });
    await loaded(h);
    await h.controller.update(row.id, "low");
    expect(h.controller.getState()).toMatchObject({
      phase: "error",
      rows: [],
      message: "unconfirmed",
    });
  });
  it("rejects duplicate or unordered page results", async () => {
    const h = harness({ list: vi.fn(async () => [row, row]) });
    await h.identity.login();
    await vi.waitFor(() => expect(h.controller.getState().phase).toBe("error"));
    expect(h.controller.getState().rows).toEqual([]);
  });
  it("pages by last confirmed id", async () => {
    const page = Array.from({ length: 100 }, (_, i) => ({
      ...row,
      id: `00000000-0000-4000-8000-${(i + 1).toString().padStart(12, "0")}`,
    }));
    const list = vi.fn(async (after?: string | null) => (after ? [] : page));
    const h = harness({ list });
    await loaded(h);
    expect(h.controller.getState().more).toBe(true);
    await h.controller.loadMore();
    expect(list).toHaveBeenLastCalledWith(page[99]?.id);
    expect(h.controller.getState()).toMatchObject({ more: false, rows: page });
  });
});
