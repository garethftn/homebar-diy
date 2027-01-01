import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { createIdentityLogin } from "./identity-login";
import { IdentityLogin } from "./IdentityLogin";

const approved = new URL("https://example.invalid/homebar/auth-test.html");
const key = "homebar-login-intent:test:/homebar/auth-test.html";
function fixture(
  suffix = "",
  enabled = true,
  intent?: string,
  current = new URL(approved.href + suffix),
) {
  const data = new Map<string, string>(intent ? [[key, intent]] : []);
  const storage = {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => {
      data.set(k, v);
    },
    removeItem: (k: string) => {
      data.delete(k);
    },
  };
  const service = {
    login: vi.fn().mockResolvedValue(undefined),
    exchange: vi.fn().mockResolvedValue(true),
    verifiedGithubSignIn: vi.fn().mockResolvedValue(true),
    logout: vi.fn().mockResolvedValue(undefined),
  };
  const createService = vi.fn(() => service);
  const replace = vi.fn();
  const controller = createIdentityLogin({
    enabled,
    approved,
    current,
    storage,
    createService,
    replace,
    scope: "test",
    now: () => 1_000_000,
  });
  return { controller, data, service, createService, replace };
}
describe("identity-only live login controller, synthetic service", () => {
  it("rejects disabled preview and strips incoming code without constructing SDK", async () => {
    const f = fixture("?code=synthetic", false, "pending:999999");
    await f.controller.initialize();
    await f.controller.login();
    expect(f.controller.getState()).toBe("disabled");
    expect(f.createService).not.toHaveBeenCalled();
    expect(f.replace).toHaveBeenCalledWith(approved.pathname);
    expect(
      renderToStaticMarkup(<IdentityLogin controller={f.controller} />),
    ).toContain('disabled=""');
  });
  it("does not construct the client until explicit login", async () => {
    const f = fixture();
    await f.controller.initialize();
    expect(f.createService).not.toHaveBeenCalled();
    await Promise.all([f.controller.login(), f.controller.login()]);
    expect(f.service.login).toHaveBeenCalledTimes(1);
    expect(f.data.get(key)).toBe("pending:1000000");
    expect(f.controller.getState()).toBe("redirecting");
  });
  it("consumes intent and cleans the URL before exchange, then verifies identity only", async () => {
    const f = fixture("?code=synthetic", true, "pending:999999");
    f.service.exchange.mockImplementationOnce(async () => {
      expect(f.data.has(key)).toBe(false);
      expect(f.replace).toHaveBeenCalledWith(approved.pathname);
      return true;
    });
    await Promise.all([f.controller.initialize(), f.controller.initialize()]);
    expect(f.service.exchange).toHaveBeenCalledTimes(1);
    expect(f.controller.getState()).toBe("verified");
    const html = renderToStaticMarkup(
      <IdentityLogin controller={f.controller} />,
    );
    expect(html).toContain("GitHub 身份已验证");
    expect(html).not.toContain("进入管理");
    expect(html).not.toContain("synthetic");
    await f.controller.logout();
    expect(f.data.has(key)).toBe(false);
    expect(f.controller.getState()).toBe("signed_out");
  });
  it.each([
    undefined,
    "pending:399999",
    "pending:1000001",
    "verified",
    "pending:bad",
  ])("blocks invalid or expired intent %s", async (intent) => {
    const f = fixture("?code=synthetic", true, intent);
    await f.controller.initialize();
    expect(f.controller.getState()).toBe("failed");
    expect(f.createService).not.toHaveBeenCalled();
    expect(f.data.has(key)).toBe(false);
  });
  it.each([
    "?code=a&code=b",
    "#access_token=synthetic",
    "?error=access_denied",
  ])("rejects malformed or cancelled callback %s", async (suffix) => {
    const f = fixture(suffix, true, "pending:999999");
    await f.controller.initialize();
    expect(f.controller.getState()).toBe("failed");
    expect(f.createService).not.toHaveBeenCalled();
    expect(f.data.has(key)).toBe(false);
  });
  it("disallows wrong path or origin", async () => {
    const f = fixture(
      "",
      true,
      undefined,
      new URL("https://other.invalid/homebar/auth-test.html?code=a"),
    );
    await f.controller.initialize();
    await f.controller.login();
    expect(f.controller.getState()).toBe("disabled");
    expect(f.createService).not.toHaveBeenCalled();
  });
  it("clears denied session and never grants admin", async () => {
    const f = fixture("?code=synthetic", true, "pending:999999");
    f.service.exchange.mockResolvedValueOnce(false);
    await f.controller.initialize();
    expect(f.service.logout).toHaveBeenCalledOnce();
    expect(f.controller.getState()).toBe("denied");
    expect(f.data.has(key)).toBe(false);
  });
  it("re-verifies persisted identity via the server on reload", async () => {
    const f = fixture("", true, "verified");
    await f.controller.initialize();
    expect(f.service.verifiedGithubSignIn).toHaveBeenCalledOnce();
    expect(f.controller.getState()).toBe("verified");
  });
  it("cleans failed exchange and shows no raw errors", async () => {
    const f = fixture("?code=synthetic", true, "pending:999999");
    f.service.exchange.mockRejectedValueOnce(Error("private test error"));
    await f.controller.initialize();
    expect(f.service.logout).toHaveBeenCalledOnce();
    expect(f.controller.getState()).toBe("failed");
    expect(
      renderToStaticMarkup(<IdentityLogin controller={f.controller} />),
    ).not.toContain("private test error");
  });
  it("fails closed on signout failure, only allows signout retry", async () => {
    const f = fixture("", true, "verified");
    await f.controller.initialize();
    f.service.logout.mockRejectedValueOnce(Error("failed"));
    await f.controller.logout();
    expect(f.controller.getState()).toBe("logout_failed");
    expect(f.data.has(key)).toBe(false);
    await f.controller.login();
    expect(f.service.login).not.toHaveBeenCalled();
    await f.controller.logout();
    expect(f.controller.getState()).toBe("signed_out");
  });
});

it("external sign-out invalidates an in-flight identity check", async () => {
  const f = fixture("", true, "verified");
  let finish!: (value: boolean) => void;
  f.service.verifiedGithubSignIn.mockReturnValueOnce(
    new Promise<boolean>((resolve) => {
      finish = resolve;
    }),
  );
  const checking = f.controller.initialize();
  f.controller.invalidate();
  finish(true);
  await checking;
  expect(f.controller.getState()).toBe("signed_out");
  expect(f.data.has(key)).toBe(false);
});
