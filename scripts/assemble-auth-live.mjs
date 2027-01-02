// Build a standalone approved test page; only explicit admin release adds a same-origin shelf entry marker.
import {
  cpSync,
  existsSync,
  lstatSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { execFileSync } from "node:child_process";
import { build } from "vite";
import react from "@vitejs/plugin-react";

const args = process.argv.slice(2);
const live = args.includes("--live");
const admin = args.includes("--admin");
if (args.length !== Number(live) + Number(admin))
  throw Error("Unexpected arguments");
const repository = process.env.GITHUB_REPOSITORY ?? "example/homebar-diy";
const match = /^([A-Za-z0-9-]+)\/([A-Za-z0-9_.-]+)$/.exec(repository);
if (!match || [".", ".."].includes(match[2])) throw Error("Invalid repository");
const [, owner, repo] = match;
const base =
  repo.toLowerCase() === `${owner.toLowerCase()}.github.io` ? "/" : `/${repo}/`;
const redirect = `https://${owner.toLowerCase()}.github.io${base}auth-test.html`;
// Fake values used only for the CI build check. Live mode requires explicit
// dispatch inputs and never loads .env files, repository secrets or fallback config.
const rawUrl = live
  ? process.env.HOMEBAR_AUTH_RELEASE_URL
  : "https://" + "a".repeat(20) + ".supabase.co";
const key = live
  ? process.env.HOMEBAR_AUTH_RELEASE_KEY
  : "sb_publishable_" + "a".repeat(25);
if (
  !/^https:\/\/[a-z0-9]{20}\.supabase\.co\/?$/.test(rawUrl ?? "") ||
  !/^sb_publishable_[A-Za-z0-9_-]{20,}$/.test(key ?? "")
)
  throw Error("Invalid identity release public configuration");
const url = rawUrl.replace(/\/$/, "");
const output = `dist-auth-live${admin ? "-admin" : ""}${live ? "" : "-check"}`;
const stage = resolve(`${output}-stage`);
if (existsSync(stage) || existsSync(output))
  throw Error("Identity output already exists");
execFileSync(process.execPath, ["scripts/audit-artifact.mjs"], {
  stdio: "inherit",
});
const root = resolve(admin ? "release/admin-live" : "release/auth-live");
await build({
  configFile: false,
  root,
  base,
  publicDir: false,
  envDir: false,
  envPrefix: "HOMEBAR_AUTH_RELEASE_UNUSED_",
  plugins: [react()],
  define: {
    __HOMEBAR_AUTH_RELEASE__: JSON.stringify({
      enabled: true,
      url,
      publishableKey: key,
      redirect,
    }),
  },
  build: {
    outDir: stage,
    emptyOutDir: false,
    assetsDir: "auth-test-assets",
    modulePreload: false,
    sourcemap: false,
    reportCompressedSize: false,
    rollupOptions: { input: join(root, "auth-test.html") },
  },
});
const htmlPath = join(stage, "auth-test.html");
let html = readFileSync(htmlPath, "utf8");
if (html.split("__HOMEBAR_AUTH_ORIGIN__").length !== 2)
  throw Error("CSP placeholder incorrect");
html = html.replace("__HOMEBAR_AUTH_ORIGIN__", url);
const csp = `default-src 'none'; script-src 'self'; connect-src ${url}; style-src 'self'; form-action 'none'; base-uri 'none'; object-src 'none'; frame-src 'none'`;
if (
  !html.includes(`content="${csp}"`) ||
  !html.includes('name="referrer" content="no-referrer"') ||
  !html.includes('name="robots" content="noindex,nofollow"')
)
  throw Error("Identity CSP or privacy controls missing");
if (
  /<\s*(?:iframe|form|input|img|object|embed|base)\b|\son[a-z]+\s*=|<script(?![^>]*\bsrc=)/i.test(
    html,
  )
)
  throw Error("Unexpected active HTML");
for (const m of html.matchAll(/\b(?:src|href)="([^"]+)"/g))
  if (
    !m[1].startsWith(base + "auth-test-assets/") ||
    !/^[-A-Za-z0-9_.]+\.(?:js|css)$/.test(
      m[1].slice((base + "auth-test-assets/").length),
    )
  )
    throw Error("Unexpected asset URL");
writeFileSync(htmlPath, html);
// Include licenses for all newly added runtime packages in the separate artifact.
const packages = [
  "@supabase/supabase-js",
  "@supabase/auth-js",
  "@supabase/functions-js",
  "@supabase/postgrest-js",
  "@supabase/realtime-js",
  "@supabase/storage-js",
  "@supabase/phoenix",
  "iceberg-js",
  "tslib",
];
let notices = "Homebar DIY identity test SDK dependencies\n";
for (const name of packages) {
  const dir = join("node_modules", name);
  const meta = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  const license = readdirSync(dir).find((n) => /^license(?:\.\w+)?$/i.test(n));
  if (!license) throw Error(`Missing license notice for ${name}`);
  notices += `\n--- ${name} ${meta.version} (${meta.license}) ---\n${readFileSync(join(dir, license), "utf8")}\n`;
}
writeFileSync(
  join(stage, "auth-test-assets", "THIRD_PARTY_LICENSES.txt"),
  notices,
  { flag: "wx" },
);
function manifest(root, dir = "") {
  const files = new Map();
  for (const name of readdirSync(join(root, dir))) {
    const rel = join(dir, name);
    const path = join(root, rel);
    const info = lstatSync(path);
    if (info.isSymbolicLink()) throw Error("Unexpected artifact symlink");
    if (info.isDirectory()) {
      for (const [nested, hash] of manifest(root, rel)) files.set(nested, hash);
    } else if (info.isFile())
      files.set(
        rel,
        createHash("sha256").update(readFileSync(path)).digest("hex"),
      );
    else throw Error("Unexpected artifact type");
  }
  return files;
}
const staged = manifest(stage);
let jsGzip = 0,
  cssGzip = 0,
  containsConfig = false;
for (const file of staged.keys()) {
  if (
    file !== "auth-test.html" &&
    !/^auth-test-assets\/(?:[A-Za-z0-9_.-]+\.(?:js|css)|THIRD_PARTY_LICENSES\.txt)$/.test(
      file,
    )
  )
    throw Error("Unexpected identity artifact file");
  const data = readFileSync(join(stage, file));
  const body = data.toString("utf8");
  if (file.endsWith(".js")) {
    jsGzip += gzipSync(data).length;
    if (body.includes(url) && body.includes(key) && body.includes(redirect))
      containsConfig = true;
    const names = [
      "inventory_admin_eligibility",
      "admin_inventory_list_v2",
      "admin_create_inventory",
      "admin_set_inventory_stock",
    ];
    if (
      admin
        ? !names.every((name) => body.includes(name)) ||
          /\badmin_inventory_list\b/.test(body) ||
          body.includes("Fixture custom")
        : names.some((name) => body.includes(name)) ||
          /\badmin_inventory_list\b/.test(body)
    )
      throw Error("Unexpected stock RPC set");
  }
  if (file.endsWith(".css")) cssGzip += gzipSync(data).length;
  const remaining = body.replaceAll(url, "").replaceAll(key, "");
  if (
    /https?:\/\/[a-z0-9-]{15,}\.supabase\.co\b|sb_(?:secret|publishable)_[A-Za-z0-9_-]{10,}|(?:gh[pousr]_|github_pat_)[a-zA-Z0-9_]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|eyJ[a-zA-Z0-9_-]{20,}\.[a-zA-Z0-9_-]{20,}\.[a-zA-Z0-9_-]{10,}/i.test(
      remaining,
    )
  )
    throw Error("Unexpected backend or credential in test artifact");
}
if (!containsConfig || jsGzip > 250000 || cssGzip > 15000)
  throw Error("Identity build missing config or exceeds size budget");
const before = manifest("dist");
if ([...staged.keys()].some((path) => before.has(path)))
  throw Error("Identity artifact collided with visitor artifact");
cpSync("dist", output, { recursive: true, errorOnExist: true, force: false });
for (const name of readdirSync(stage))
  cpSync(join(stage, name), join(output, name), {
    recursive: true,
    errorOnExist: true,
    force: false,
  });
// Single allowlisted change to the copied visitor HTML: a navigation-only marker.
// The unconfigured dist and all visitor JS/CSS remain byte-identical. No SDK or
// backend config enters the public page; authentication remains on the callback.
let expectedIndexHash = before.get("index.html");
if (admin) {
  const original = readFileSync(join("dist", "index.html"), "utf8");
  const marker = `<meta name="homebar-owner-entry" content="${base}auth-test.html">`;
  if (
    original.includes("homebar-owner-entry") ||
    original.split("</head>").length !== 2
  )
    throw Error("Unexpected visitor HTML for owner entry marker");
  const linked = original.replace("</head>", `${marker}\n</head>`);
  writeFileSync(join(output, "index.html"), linked);
  expectedIndexHash = createHash("sha256").update(linked).digest("hex");
}
const after = manifest(output);
if (after.size !== before.size + staged.size)
  throw Error("Unexpected identity artifact additions");
for (const [p, h] of [...before, ...staged])
  if (after.get(p) !== (admin && p === "index.html" ? expectedIndexHash : h))
    throw Error("Artifact byte mismatch");
console.log(
  `${admin ? "Admin stock" : "Identity"} test audited: ${jsGzip} gzip JS bytes, ${cssGzip} gzip CSS bytes; ${before.size - (admin ? 1 : 0)} unchanged visitor files${admin ? ", one navigation-only marker" : ""}, ${staged.size} identity-only files. ${live ? "Explicit release build" : "Synthetic-only CI build"}.`,
);
