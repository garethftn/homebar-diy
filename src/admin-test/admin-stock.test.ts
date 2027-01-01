import { beforeEach, describe, expect, it, vi } from "vitest";
import { createOAuthClient } from "../auth-test/oauth-flow";
import { createAdminStockService } from "./admin-stock";
import type { StockRow } from "./stock-model";
vi.mock("../auth-test/oauth-flow", () => ({ createOAuthClient: vi.fn() }));
const rpc = vi.fn();
const schema = vi.fn(() => ({ rpc }));
const auth = {
  client: { schema, auth: { onAuthStateChange: vi.fn() } },
  login: vi.fn(),
  exchange: vi.fn(),
  verifiedGithubSignIn: vi.fn(),
  logout: vi.fn(),
};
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
function service() {
  return createAdminStockService(
    "mock",
    "mock",
    new URL("https://example.invalid/auth-test.html"),
    {} as Storage,
  );
}
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(createOAuthClient).mockReturnValue(
    auth as unknown as ReturnType<typeof createOAuthClient>,
  );
  auth.verifiedGithubSignIn.mockResolvedValue(true);
});
describe("restricted SDK RPC adapter", () => {
  it("identity alone never implies owner eligibility", async () => {
    auth.verifiedGithubSignIn.mockResolvedValue(false);
    expect(await service().eligible()).toBe(false);
    expect(rpc).not.toHaveBeenCalled();
  });
  it("calls exact allowed schema and function names", async () => {
    rpc
      .mockResolvedValueOnce({ data: true, error: null })
      .mockResolvedValueOnce({
        data: [{ ...row, private_note: "never exposed" }],
        error: null,
      })
      .mockResolvedValueOnce({
        data: [
          {
            id: row.id,
            stock_status: "low",
            revision: 2,
            updated_at: row.updated_at,
          },
        ],
        error: null,
      });
    const s = service();
    expect(await s.eligible()).toBe(true);
    expect(await s.list()).toEqual([row]);
    expect(await s.update(row, "low")).toEqual({
      ...row,
      stock_status: "low",
      revision: 2,
    });
    expect(schema).toHaveBeenCalledWith("homebar_client");
    expect(rpc.mock.calls).toEqual([
      ["inventory_admin_eligibility"],
      ["admin_inventory_list", { p_after: null, p_limit: 100 }],
      [
        "admin_set_inventory_stock",
        { p_id: row.id, p_revision: 1, p_status: "low" },
      ],
    ]);
  });
  it("maps unauthorized and conflicting RPC safely", async () => {
    const s = service();
    rpc
      .mockResolvedValueOnce({ data: null, error: { code: "42501" } })
      .mockResolvedValueOnce({ data: null, error: { code: "40001" } });
    await expect(s.list()).rejects.toThrow("ADMIN_REQUIRED");
    await expect(s.update(row, "out")).rejects.toThrow("STOCK_CONFLICT");
  });
  it("fails closed on incorrect acknowledgement", async () => {
    rpc.mockResolvedValueOnce({
      data: [
        {
          id: row.id,
          stock_status: "low",
          revision: 1,
          updated_at: row.updated_at,
        },
      ],
      error: null,
    });
    await expect(service().update(row, "low")).rejects.toThrow("SAVE_FAILED");
  });
});
