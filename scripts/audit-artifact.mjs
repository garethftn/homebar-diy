// M0 guard: static files only, exact Pages base, no configured backend or secret patterns.
import { readFileSync, readdirSync, lstatSync } from "node:fs";
import { join } from "node:path";

const repository = process.env.GITHUB_REPOSITORY ?? "example/homebar-diy";
const match = /^([A-Za-z0-9-]+)\/([A-Za-z0-9_.-]+)$/.exec(repository);
if (!match) throw new Error("Invalid GITHUB_REPOSITORY");
const [, owner, repo] = match;
const base =
  repo.toLowerCase() === `${owner.toLowerCase()}.github.io` ? "/" : `/${repo}/`;
const index = readFileSync("dist/index.html", "utf8");
if (
  !index.includes(`src="${base}assets/`) ||
  !index.includes(`href="${base}assets/`)
) {
  throw new Error("Built Pages paths do not match the repository.");
}
const forbidden = [
  /admin_create_inventory|admin_inventory_list_v2|admin-preview\/index\.html/,
  /auth-test\.html|auth-test-assets\/|local-(?:oauth|admin|connect|preview|inventory)\.html/,
  /https?:\/\/[a-z0-9-]+\.supabase\.co\b/i,
  /(?:gh[pousr]_|github_pat_)[a-zA-Z0-9_]{20,}/,
  /sb_(?:secret|publishable)_[a-zA-Z0-9_-]{10,}/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /eyJ[a-zA-Z0-9_-]{20,}\.[a-zA-Z0-9_-]{20,}\.[a-zA-Z0-9_-]{10,}/,
];
function scan(dir) {
  for (const name of readdirSync(dir)) {
    if (name === "auth-test.html")
      throw new Error("Auth test page in visitor artifact");
    const path = join(dir, name);
    const stat = lstatSync(path);
    if (stat.isSymbolicLink())
      throw new Error(`Unexpected symlink in build: ${path}`);
    if (stat.isDirectory()) {
      if (name !== "assets")
        throw new Error(`Unexpected build directory: ${path}`);
      scan(path);
    } else {
      if (
        path !== "dist/THIRD_PARTY_LICENSES.txt" &&
        !/\.(?:html|css|js)$/.test(name)
      )
        throw new Error(`Unexpected build file: ${path}`);
      if (
        forbidden.some((pattern) => pattern.test(readFileSync(path, "utf8")))
      ) {
        throw new Error(`Potential secret or backend endpoint in ${path}`);
      }
    }
  }
}
scan("dist");
console.log(`M0 artifact audit passed; Pages base: ${base}`);
