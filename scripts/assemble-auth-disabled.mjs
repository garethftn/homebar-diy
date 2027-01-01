// Disabled HTTPS identity shell: no network client, JS, form or credentials.
// The normal visitor build is independently audited and copied byte-for-byte.
import {
  cpSync,
  existsSync,
  lstatSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";

const source = "release/auth-disabled";
const output = "dist-auth-test";
const route = "auth-test.html";
const policy =
  "default-src 'none'; script-src 'none'; connect-src 'none'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'; object-src 'none'; frame-src 'none'";

execFileSync(process.execPath, ["scripts/audit-artifact.mjs"], {
  stdio: "inherit",
});
if (existsSync(output)) throw Error("Auth shell output already exists");
const names = readdirSync(source);
if (names.length !== 1 || names[0] !== route)
  throw Error("Unexpected test-shell source");
const sourceFile = join(source, route);
if (!lstatSync(sourceFile).isFile()) throw Error("Test shell must be a file");
const bytes = readFileSync(sourceFile);
const html = bytes.toString("utf8");
if (bytes.length > 10 * 1024) throw Error("Test shell exceeds 10 KiB");
if (
  !html.includes('http-equiv="Content-Security-Policy"') ||
  !html.includes(`content="${policy}"`) ||
  !html.includes('name="referrer" content="no-referrer"') ||
  !html.includes('name="robots" content="noindex,nofollow"') ||
  !html.includes('<button type="button" disabled>') ||
  !html.includes("登录尚未开放")
)
  throw Error("Disabled shell controls missing or changed");
if (
  /<\s*(?:script|iframe|form|input|a|link|img|object|embed|svg|video|audio|base)\b/i.test(
    html,
  ) ||
  /\s(?:src|href|action|formaction|on[a-z]+|srcdoc)\s*=/i.test(html) ||
  /url\s*\(|@import|https?:|sb_(?:secret|publishable)_|<meta[^>]*http-equiv\s*=\s*["']refresh/i.test(
    html,
  )
)
  throw Error("Unexpected active content, network reference or credential");
const buttons = html.match(/<button\b[^>]*>/gi) ?? [];
if (buttons.length !== 1 || buttons[0] !== '<button type="button" disabled>')
  throw Error("Unexpected login control");
function manifest(root, dir = "") {
  const files = new Map();
  for (const name of readdirSync(join(root, dir))) {
    const rel = join(dir, name);
    const path = join(root, rel);
    const info = lstatSync(path);
    if (info.isSymbolicLink()) throw Error("Unexpected link");
    if (info.isDirectory()) {
      for (const [nested, hash] of manifest(root, rel)) files.set(nested, hash);
    } else if (info.isFile()) {
      files.set(
        rel,
        createHash("sha256").update(readFileSync(path)).digest("hex"),
      );
    } else throw Error("Unexpected artifact type");
  }
  return files;
}
const before = manifest("dist");
if (before.has(route)) throw Error("Auth shell collided with visitor artifact");
cpSync("dist", output, { recursive: true, errorOnExist: true, force: false });
writeFileSync(join(output, route), bytes, { flag: "wx" });
const after = manifest(output);
if (after.size !== before.size + 1)
  throw Error("Unexpected artifact additions");
for (const [path, digest] of before) {
  if (after.get(path) !== digest) throw Error("Visitor artifact changed");
}
if (after.get(route) !== createHash("sha256").update(bytes).digest("hex"))
  throw Error("Test shell content changed");
console.log(
  `Disabled test shell audited: ${bytes.length} bytes, ${before.size} unchanged visitor files, one extra HTML file.`,
);
