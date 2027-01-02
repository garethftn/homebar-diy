// The optional marker is generated only by the explicit administrator release.
// Do not accept external origins, arbitrary redirects or query parameters.
export function safeOwnerEntry(
  content: string | null | undefined,
  current: string,
): string | undefined {
  if (!content || !content.startsWith("/") || content.startsWith("//"))
    return undefined;
  try {
    const here = new URL(current);
    const entry = new URL(content, here);
    const directory = here.pathname.slice(
      0,
      here.pathname.lastIndexOf("/") + 1,
    );
    if (
      entry.origin !== here.origin ||
      entry.search ||
      entry.hash ||
      entry.pathname !== content ||
      !entry.pathname.startsWith(directory)
    )
      return undefined;
    if (!/^[-a-z0-9]+\.html$/.test(entry.pathname.slice(directory.length)))
      return undefined;
    return entry.pathname;
  } catch {
    return undefined;
  }
}
export function configuredOwnerEntry(): string | undefined {
  if (typeof document === "undefined") return undefined;
  return safeOwnerEntry(
    document
      .querySelector('meta[name="homebar-owner-entry"]')
      ?.getAttribute("content"),
    window.location.href,
  );
}
