import { describe, expect, it } from "vitest";
import { safeOwnerEntry } from "./owner-entry";
const current = "https://example.github.io/bar/#/shelf";
describe("owner navigation marker", () => {
  it("requires exact same project path, no query or external redirect", () => {
    expect(safeOwnerEntry("/bar/auth-test.html", current)).toBe(
      "/bar/auth-test.html",
    );
    for (const value of [
      undefined,
      "https://evil.example/owner.html",
      "//evil.example/owner.html",
      "/elsewhere/owner.html",
      "/bar/../owner.html",
      "/bar/owner.html?token=x",
      "/bar/owner.html#x",
      "/bar/nested/owner.html",
    ])
      expect(safeOwnerEntry(value, current)).toBeUndefined();
  });
});
