import { describe, expect, it, vi } from "vitest";
import {
  prepareHostedIdentity,
  type HostedIdentityConfig,
} from "./hosted-identity-entry";
import { createOAuthClient } from "./oauth-flow";

vi.mock("./oauth-flow", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./oauth-flow")>()),
  createOAuthClient: vi.fn(),
}));
const approved = new URL("https://example.invalid/homebar/auth-test.html");
const config: HostedIdentityConfig = {
  enabled: true,
  url: "https://" + "a".repeat(20) + ".supabase.co",
  publishableKey: "sb_publishable_" + "a".repeat(25),
  approvedRedirect: approved,
};
function makeStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => {
      data.set(k, v);
    },
    removeItem: (k) => {
      data.delete(k);
    },
    clear: () => data.clear(),
    key: (i) => [...data.keys()][i] ?? null,
  };
}
describe("explicit hosted identity entry", () => {
  it.each([
    { enabled: false },
    { url: undefined },
    { publishableKey: "invalid" },
  ])("fails closed without explicit valid configuration %o", async (patch) => {
    vi.mocked(createOAuthClient).mockClear();
    const controller = prepareHostedIdentity(
      { ...config, ...patch },
      approved,
      makeStorage(),
      vi.fn(),
    );
    await controller.initialize();
    await controller.login();
    expect(controller.getState()).toBe("disabled");
    expect(createOAuthClient).not.toHaveBeenCalled();
  });
  it("does not construct SDK until user chooses login at exact approved route", async () => {
    const login = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createOAuthClient)
      .mockClear()
      .mockReturnValue({
        login,
        exchange: vi.fn(),
        verifiedGithubSignIn: vi.fn(),
        logout: vi.fn(),
      } as unknown as ReturnType<typeof createOAuthClient>);
    const storage = makeStorage();
    const wrong = prepareHostedIdentity(
      config,
      new URL("https://example.invalid/other"),
      storage,
      vi.fn(),
    );
    await wrong.initialize();
    await wrong.login();
    expect(createOAuthClient).not.toHaveBeenCalled();
    const controller = prepareHostedIdentity(
      config,
      approved,
      storage,
      vi.fn(),
    );
    await controller.initialize();
    expect(createOAuthClient).not.toHaveBeenCalled();
    await controller.login();
    expect(createOAuthClient).toHaveBeenCalledExactlyOnceWith(
      config.url,
      config.publishableKey,
      approved,
      storage,
    );
    expect(login).toHaveBeenCalledOnce();
  });
});
