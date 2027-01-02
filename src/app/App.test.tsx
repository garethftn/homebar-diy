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
  it("renders all routes and four generic assets without calling fetch", () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    try {
      const html = renderShell();
      expect(html).toContain("Homebar DIY");
      expect(html).toContain("Bar not configured");
      expect(html.match(/Bar not configured/g)).toHaveLength(1);
      for (const asset of ["bottle", "cocktail", "shaker", "ingredient"]) {
        expect(html).toContain(`data-asset-kind="${asset}"`);
      }
      for (const route of [
        "/menu",
        "/shelf",
        "/mix",
        "/orders",
        "/notebook",
        "/admin",
      ]) {
        expect(html).toContain(`href="${route}"`);
      }
      expect(html).not.toContain('href="/taste"');
      expect(fetch).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it.each([
    ["/menu", "Menu"],
    ["/shelf", "My shelf"],
    ["/taste", "Menu"],
    ["/mix", "DIY"],
    ["/orders", "Gathering &amp; orders"],
  ])("renders isolated demo %s without network", (path, message) => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    try {
      const html = renderShell(path);
      expect(html).toContain("Interactive demo");
      expect(html).toContain("no real orders or cloud writes");
      expect(html).toContain(message);
      expect(fetch).not.toHaveBeenCalled();
      expect(html).not.toMatch(
        /supabase\.co|sb_publishable_|admin_create_inventory/,
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it.each([
    ["/notebook", "identity and storage"],
    ["/admin", "server-verified administrator access"],
    ["/admin/login", "server-verified administrator access"],
  ])("fails closed on %s", (path, message) => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    try {
      const html = renderShell(path);
      expect(html).toContain("Bar not configured");
      expect(html).toContain(message);
      expect(html).toContain('href="/"');
      expect(html).not.toContain("<form");
      expect(fetch).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it.each(["/notebook", "/admin"])(
    "does not expose enabled real business mutations on %s",
    (path) => {
      const html = renderShell(path);
      expect(html.match(/<button/g)).toHaveLength(1);
      expect(html).not.toContain("<form");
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
    expect(renderShell("/")).toContain('aria-current="page"');
    expect(renderShell("/menu").match(/aria-current="page"/g)).toHaveLength(1);
    const unknown = renderShell("/unsupported");
    expect(unknown).toContain("Page not found");
    expect(unknown).not.toContain("<form");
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
