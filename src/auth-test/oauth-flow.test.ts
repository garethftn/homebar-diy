import { describe, expect, it, vi } from "vitest";
import { consumeOAuthCallback, validateOAuthRedirect } from "./oauth-flow";
const approved = new URL("https://example.invalid/homebar/auth-test.html");
describe("owner-only OAuth callback preparation", () => {
  it("accepts PKCE code and flow id, strips URL before exchange", () => {
    const clean = vi.fn();
    const result = consumeOAuthCallback(
      new URL(approved.href + "?code=test-code&sb_flow_id=test-flow"),
      approved,
      clean,
    );
    expect(clean).toHaveBeenCalledExactlyOnceWith(approved.pathname);
    expect(result).toEqual({
      kind: "code",
      code: "test-code",
      flowId: "test-flow",
    });
  });
  it("accepts a clean return path without side effects", () => {
    const clean = vi.fn();
    expect(consumeOAuthCallback(approved, approved, clean)).toEqual({
      kind: "none",
    });
    expect(clean).not.toHaveBeenCalled();
  });
  it.each([
    "?error=access_denied&error_description=private",
    "?code=a&code=b",
    "?code=a&sb_flow_id=a&sb_flow_id=b",
    "?code=",
    "?code=bad%20code",
    "?code=a&next=https%3A%2F%2Fexample.invalid",
    "#access_token=synthetic",
    "?code=a#x",
  ])("rejects and strips malformed response %s", (suffix) => {
    const clean = vi.fn();
    expect(
      consumeOAuthCallback(new URL(approved.href + suffix), approved, clean),
    ).toEqual({ kind: "invalid" });
    expect(clean).toHaveBeenCalledExactlyOnceWith(approved.pathname);
  });
  it("rejects different origin or path without exchange", () => {
    const clean = vi.fn();
    for (const url of [
      "https://other.invalid/homebar/auth-test.html?code=a",
      "https://example.invalid/other?code=a",
    ])
      expect(consumeOAuthCallback(new URL(url), approved, clean)).toEqual({
        kind: "invalid",
      });
    expect(clean).not.toHaveBeenCalled();
  });
  it.each([
    "http://example.invalid/auth",
    "https://example.invalid/auth?next=a",
    "https://example.invalid/auth#hash",
    "https://user@example.invalid/auth",
  ])("rejects unsafe approved redirect %s", (uri) => {
    expect(() => validateOAuthRedirect(new URL(uri))).toThrow(
      "INVALID_REDIRECT",
    );
  });
  it("allows explicit localhost loopback with exact path", () =>
    expect(
      validateOAuthRedirect(
        new URL("http://127.0.0.1:5173/homebar-diy/local-oauth.html"),
      ),
    ).toContain("127.0.0.1"));
});
