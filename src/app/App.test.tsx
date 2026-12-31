import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { pagesBasePath } from "./pages-base";

function renderShell(path = "/", language: "en" | "zh" = "en") {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <App initialLanguage={language} />
    </MemoryRouter>,
  );
}

describe("M1a unconfigured shell", () => {
  it("renders navigation and clearly identified generic artwork without calling fetch", () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    try {
      const html = renderShell();
      expect(html).toContain("Homebar DIY");
      expect(html).toContain("Setup required");
      expect(html).toContain("Not connected");
      expect(html).toContain("Generic artwork only");
      for (const route of [
        "/menu",
        "/shelf",
        "/taste",
        "/mix",
        "/orders",
        "/notebook",
        "/admin",
      ]) {
        expect(html).toContain(`href="${route}"`);
      }
      expect(fetch).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it.each([
    ["/menu", "Published recipes"],
    ["/shelf", "inventory is not connected"],
    ["/taste", "No recommendations"],
    ["/mix", "Nothing is mixed"],
    ["/orders", "No order history"],
    ["/notebook", "No submissions"],
    ["/admin", "server-side owner allowlist"],
    ["/admin/login", "server-side owner allowlist"],
  ])("fails closed on %s", (path, message) => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    try {
      const html = renderShell(path);
      expect(html).toContain("Setup required");
      expect(html).toContain(message);
      expect(html).toContain('href="/"');
      expect(html).not.toContain("<form");
      expect(fetch).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it.each(["/taste", "/mix", "/orders", "/notebook", "/admin"])(
    "does not expose an enabled business mutation on %s",
    (path) => {
      const html = renderShell(path);
      expect(html).toContain('disabled=""');
      expect(html).toContain("Available after configuration");
      expect(html).not.toContain("<input");
    },
  );

  it("renders one selected language at a time", () => {
    const english = renderShell("/", "en");
    const chinese = renderShell("/", "zh");
    expect(english).toContain('lang="en"');
    expect(english).toContain("Your home bar");
    expect(english).not.toContain("我的吧台");
    expect(chinese).toContain('lang="zh-CN"');
    expect(chinese).toContain("我的吧台");
    expect(chinese).toContain("尚未配置");
    expect(chinese).not.toContain("Your home bar");
  });

  it("uses accessible active-route indication and a safe unknown route", () => {
    expect(renderShell("/menu")).toContain('aria-current="page"');
    const unknown = renderShell("/unsupported");
    expect(unknown).toContain("Page not found");
    expect(unknown).toContain("Setup required");
    expect(unknown).toContain("Back to bar");
  });
});

describe("GitHub Pages base path", () => {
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
