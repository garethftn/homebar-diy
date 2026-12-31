import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  AssetTemplate,
  resolveAssetTemplateSrc,
  type AssetKind,
} from "./AssetTemplate";

const kinds: AssetKind[] = ["bottle", "cocktail", "shaker", "ingredient"];

describe("AssetTemplate", () => {
  it.each(kinds)(
    "provides an independent %s fallback without an image request",
    (kind) => {
      const html = renderToStaticMarkup(<AssetTemplate kind={kind} />);
      expect(html).toContain(`data-asset-kind="${kind}"`);
      expect(html).toContain('data-asset-source="placeholder"');
      expect(html).toContain('aria-hidden="true"');
      expect(html).not.toContain("<img");
      expect(html).not.toContain('role="img"');
    },
  );

  it("exposes an accessible name only when provided and retains custom class", () => {
    const html = renderToStaticMarkup(
      <AssetTemplate
        kind="bottle"
        label=" Generic bottle "
        className="tile-image"
      />,
    );
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Generic bottle"');
    expect(html).toContain("tile-image");
    const blankLabel = renderToStaticMarkup(
      <AssetTemplate kind="bottle" label=" " />,
    );
    expect(blankLabel).not.toContain('role="img"');
  });

  it("uses a reviewed same-app raster override, without duplicate image alt text", () => {
    const html = renderToStaticMarkup(
      <AssetTemplate
        kind="cocktail"
        label="Generic drink"
        src="assets/drinks/generic.webp"
      />,
    );
    expect(html).toContain('data-asset-source="local"');
    expect(html).toContain('alt=""');
    expect(html).toContain(
      `${import.meta.env.BASE_URL}assets/drinks/generic.webp`,
    );
    expect(html).not.toContain('data-asset-source="placeholder"');
  });

  it("falls back immediately when a network image is passed", () => {
    const html = renderToStaticMarkup(
      <AssetTemplate kind="shaker" src="https://example.test/asset.png" />,
    );
    expect(html).toContain('data-asset-source="placeholder"');
    expect(html).not.toContain("example.test");
  });
});

describe("resolveAssetTemplateSrc", () => {
  it("resolves canonical and already-prefixed paths for independent deploys", () => {
    expect(
      resolveAssetTemplateSrc("assets/bar/generic.webp", "/fork.bar/"),
    ).toBe("/fork.bar/assets/bar/generic.webp");
    expect(
      resolveAssetTemplateSrc("/fork.bar/assets/icon.avif", "/fork.bar/"),
    ).toBe("/fork.bar/assets/icon.avif");
    expect(resolveAssetTemplateSrc("/assets/asset.PNG", "/")).toBe(
      "/assets/asset.PNG",
    );
    expect(resolveAssetTemplateSrc("assets/asset.png", "/")).toBe(
      "/assets/asset.png",
    );
  });

  it.each([
    undefined,
    "",
    "https://example.test/assets/image.png",
    "//example.test/assets/image.png",
    "data:image/png;base64,abc",
    "blob:https://example.test/image.png",
    "javascript:alert(1)",
    "assets/../image.png",
    "assets/%2e%2e/image.png",
    "assets/image.png?x=3",
    "assets/image.png#hash",
    "assets/foo\\image.png",
    "assets//image.png",
    "assets/image.svg",
    "/other-app/assets/icon.png",
    "/assets/icon.png",
  ])("rejects unsafe/nonlocal override %s", (src) => {
    expect(resolveAssetTemplateSrc(src, "/homebar-diy/")).toBeUndefined();
  });

  it.each([
    "//example.test/",
    "/../",
    "/./",
    "/assets",
    "https://example.test/",
  ])("rejects malformed or remote app base %s", (base) => {
    expect(resolveAssetTemplateSrc("assets/icon.png", base)).toBeUndefined();
  });
});
