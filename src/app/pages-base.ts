// Local development uses the canonical project subpath; fork builds use their own repository.
export function pagesBasePath(repository?: string): string {
  if (repository === undefined) return "/homebar-diy/";
  const match = /^([A-Za-z0-9-]+)\/([A-Za-z0-9_.-]+)$/.exec(repository);
  if (!match || match[2] === "." || match[2] === "..") {
    throw new Error("Invalid GITHUB_REPOSITORY");
  }
  const owner = match[1]!;
  const name = match[2]!;
  return name.toLowerCase() === `${owner.toLowerCase()}.github.io`
    ? "/"
    : `/${name}/`;
}
