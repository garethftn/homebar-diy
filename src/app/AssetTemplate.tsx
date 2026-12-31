import { useState } from "react";
import styles from "./AssetTemplate.module.css";

export type AssetKind = "bottle" | "cocktail" | "shaker" | "ingredient";

interface AssetTemplateProps {
  kind: AssetKind;
  label?: string | undefined;
  className?: string | undefined;
  src?: string | undefined;
}

/**
 * The caller chooses reviewed raster assets from this app's own assets directory.
 * Runtime/remote image locations are intentionally unsupported.
 */
export function resolveAssetTemplateSrc(
  src?: string,
  base = import.meta.env.BASE_URL,
): string | undefined {
  if (
    !src ||
    !/^\/(?:[A-Za-z0-9_.-]+\/)*$/.test(base) ||
    base.split("/").some((part) => part === "." || part === "..")
  ) {
    return undefined;
  }
  const path = src.startsWith(base) ? src.slice(base.length) : src;
  if (
    !/^assets\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*\.(?:png|webp|jpe?g|avif)$/i.test(
      path,
    )
  ) {
    return undefined;
  }
  return `${base}${path}`;
}

function AssetVisual({
  kind,
  src,
}: {
  kind: AssetKind;
  src: string | undefined;
}) {
  const [failed, setFailed] = useState(false);
  if (src && !failed) {
    return (
      <img
        className={styles.image}
        alt=""
        aria-hidden="true"
        src={src}
        data-asset-source="local"
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <span
      className={`${styles.pixel} ${styles[kind]}`}
      aria-hidden="true"
      data-asset-source="placeholder"
    />
  );
}

/** Original, replaceable CSS pictograms. They never represent real stock. */
export function AssetTemplate({
  kind,
  label,
  className,
  src,
}: AssetTemplateProps) {
  const resolvedSrc = resolveAssetTemplateSrc(src);
  const accessibleName = label?.trim();
  return (
    <span
      className={[styles.template, className].filter(Boolean).join(" ")}
      data-asset-kind={kind}
      role={accessibleName ? "img" : undefined}
      aria-label={accessibleName || undefined}
      aria-hidden={accessibleName ? undefined : true}
    >
      {/* Key the image's error state to its URL, so changing a broken asset recovers. */}
      <AssetVisual
        key={resolvedSrc ?? "placeholder"}
        kind={kind}
        src={resolvedSrc}
      />
    </span>
  );
}
