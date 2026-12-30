import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { pagesBasePath } from "./pages-base";

describe("M0 placeholder", () => {
  it("renders only the generic setup notice without calling fetch", () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    try {
      const html = renderToStaticMarkup(<App />);
      expect(html).toContain("Homebar DIY");
      expect(html).toContain("Setup required");
      expect(html).toContain("尚未配置");
      expect(fetch).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it("uses the canonical local repository base path", () => {
    expect(pagesBasePath()).toBe("/homebar-diy/");
  });
  it("derives independent fork and root-site paths", () => {
    expect(pagesBasePath("example/another-bar")).toBe("/another-bar/");
    expect(pagesBasePath("example/example.github.io")).toBe("/");
  });
  it("rejects malformed repository names", () => {
    expect(() => pagesBasePath("example/../x")).toThrow();
    expect(() => pagesBasePath("example/..")).toThrow();
  });
});
