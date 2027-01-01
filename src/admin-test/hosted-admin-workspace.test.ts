import { beforeEach, describe, expect, it, vi } from "vitest";
import { prepareHostedAdminWorkspace } from "./hosted-admin-workspace";
import { createAdminStockService } from "./admin-stock";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { AdminStock } from "./AdminStock";
vi.mock("./admin-stock", () => ({ createAdminStockService: vi.fn() }));
const approved = new URL("https://example.invalid/homebar/admin-test.html");
const config = {
  enabled: true,
  url: "https://" + "a".repeat(20) + ".supabase.co",
  publishableKey: "sb_publishable_" + "a".repeat(25),
  approvedRedirect: approved,
};
function makeStorage() {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => {
      data.set(k, v);
    },
    removeItem: (k: string) => {
      data.delete(k);
    },
    clear: () => data.clear(),
    key: (i: number) => [...data.keys()][i] ?? null,
  };
}
const storeKey = `homebar-login-intent:${new URL(config.url).hostname}:${approved.pathname}`;
const fake = {
  watch: vi.fn((callback: (event: "signed_out" | "recheck") => void) => {
    void callback;
    return () => {};
  }),
  identity: {
    login: vi.fn(),
    exchange: vi.fn(),
    verifiedGithubSignIn: vi.fn(),
    logout: vi.fn(),
  },
  eligible: vi.fn(),
  list: vi.fn(),
  update: vi.fn(),
};
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(createAdminStockService).mockReturnValue(
    fake as unknown as ReturnType<typeof createAdminStockService>,
  );
  fake.identity.exchange.mockResolvedValue(true);
  fake.identity.verifiedGithubSignIn.mockResolvedValue(true);
  fake.eligible.mockResolvedValue(false);
  fake.list.mockResolvedValue([]);
});
describe("hosted admin composition", () => {
  it.each([{ enabled: false }, { url: undefined }, { publishableKey: "bad" }])(
    "never constructs an SDK when disabled/invalid",
    async (patch) => {
      const p = prepareHostedAdminWorkspace(
        { ...config, ...patch },
        approved,
        makeStorage(),
        vi.fn(),
      );
      await p.identity.initialize();
      await p.identity.login();
      await p.workspace.refresh();
      expect(createAdminStockService).not.toHaveBeenCalled();
      expect(p.workspace.getState().phase).toBe("locked");
    },
  );
  it("clean visit does not construct an SDK; wrong route remains locked", async () => {
    const p = prepareHostedAdminWorkspace(
      config,
      approved,
      makeStorage(),
      vi.fn(),
    );
    await p.identity.initialize();
    expect(createAdminStockService).not.toHaveBeenCalled();
    const wrong = prepareHostedAdminWorkspace(
      config,
      new URL("https://example.invalid/else"),
      makeStorage(),
      vi.fn(),
    );
    await wrong.identity.initialize();
    await wrong.identity.login();
    expect(createAdminStockService).not.toHaveBeenCalled();
  });
  it("verified callback without admin grant never lists stock", async () => {
    const storage = makeStorage();
    storage.setItem(storeKey, `pending:${Date.now()}`);
    const p = prepareHostedAdminWorkspace(
      config,
      new URL(approved.href + "?code=fake"),
      storage,
      vi.fn(),
    );
    await p.identity.initialize();
    await vi.waitFor(() => expect(p.workspace.getState().phase).toBe("denied"));
    expect(p.identity.getState()).toBe("verified");
    expect(fake.list).not.toHaveBeenCalled();
  });
  it("verified identity plus server eligibility enables only stock workflow", async () => {
    fake.eligible.mockResolvedValue(true);
    const storage = makeStorage();
    storage.setItem(storeKey, "verified");
    const p = prepareHostedAdminWorkspace(config, approved, storage, vi.fn());
    await p.identity.initialize();
    await vi.waitFor(() => expect(p.workspace.getState().phase).toBe("ready"));
    expect(fake.list).toHaveBeenCalledWith(null);
    await p.identity.logout();
    expect(p.workspace.getState()).toMatchObject({ phase: "locked", rows: [] });
  });
  it("external SDK signout clears displayed stock and blocks further reads", async () => {
    fake.eligible.mockResolvedValue(true);
    const storage = makeStorage();
    storage.setItem(storeKey, "verified");
    const p = prepareHostedAdminWorkspace(config, approved, storage, vi.fn());
    await p.identity.initialize();
    await vi.waitFor(() => expect(p.workspace.getState().phase).toBe("ready"));
    expect(
      renderToStaticMarkup(createElement(AdminStock, { controller: p })),
    ).toContain("管理员权限已确认");
    fake.watch.mock.calls[0]?.[0]("signed_out");
    expect(p.identity.getState()).toBe("signed_out");
    expect(p.workspace.getState()).toMatchObject({ phase: "locked", rows: [] });
    await p.workspace.refresh();
    expect(fake.list).toHaveBeenCalledTimes(1);
    expect(
      renderToStaticMarkup(createElement(AdminStock, { controller: p })),
    ).not.toContain("管理员权限已确认");
  });
});
