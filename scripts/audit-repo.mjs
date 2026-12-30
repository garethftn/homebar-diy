// A deliberately narrow M0 guard; not a substitute for source review or a full secrets scanner.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
const paths = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
  .split("\0")
  .filter(Boolean);
const forbiddenPaths =
  /(^|\/)(?:private|backups|node_modules|dist|\.gh-auth)(\/|$)|(^|\/)\.env(?:$|\.(?!example$))|\.(?:pem|key)$/i;
const patterns = [
  /https?:\/\/[a-z0-9-]{15,}\.supabase\.co\b/i,
  /(?:gh[pousr]_|github_pat_)[a-zA-Z0-9_]{20,}/,
  /sb_secret_[a-zA-Z0-9_-]{10,}/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /eyJ[a-zA-Z0-9_-]{20,}\.[a-zA-Z0-9_-]{20,}\.[a-zA-Z0-9_-]{10,}/,
];
for (const path of paths) {
  if (forbiddenPaths.test(path))
    throw new Error(`Prohibited public repository path: ${path}`);
  const data = readFileSync(path, "utf8");
  if (patterns.some((p) => p.test(data)))
    throw new Error(`Potential secret in ${path}`);
}
console.log(
  `M0 repository-pattern scan passed (${paths.length} tracked files).`,
);
