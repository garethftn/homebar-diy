// Local-only browser test. No real Auth, remote requests or fixture persistence.
import { build } from "vite";
import react from "@vitejs/plugin-react";
import { createServer } from "node:http";
import { spawn, spawnSync } from "node:child_process";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { resolve, join, relative } from "node:path";
import assert from "node:assert/strict";
const chromium = process.env.CHROMIUM_BIN || "chromium";
const probe = spawnSync(chromium, ["--version"], { encoding: "utf8" });
if (probe.status !== 0)
  throw Error(
    "Chromium executable unavailable; set CHROMIUM_BIN to a working Chromium binary.",
  );
const work = await mkdtemp(resolve("../intake-qa-"));
const out = join(work, "site");
let browser, server, ws;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function eventually(fn) {
  for (let i = 0; i < 80; i++) {
    const r = await fn();
    if (r) return r;
    await wait(100);
  }
  throw Error("Preview condition not met");
}
try {
  await build({
    configFile: false,
    root: process.cwd(),
    envDir: false,
    publicDir: false,
    base: "/",
    plugins: [react()],
    build: {
      outDir: out,
      rollupOptions: { input: resolve("release/admin-preview/index.html") },
    },
  });
  const paths = new Map();
  async function files(dir) {
    for (const e of await readdir(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) await files(p);
      else paths.set("/" + relative(out, p), p);
    }
  }
  await files(out);
  const html = "/release/admin-preview/index.html";
  server = createServer(async (req, res) => {
    const p = paths.get(new URL(req.url, "http://localhost").pathname);
    if (!p) {
      res.writeHead(404).end();
      return;
    }
    res.setHeader(
      "Content-Type",
      p.endsWith(".html")
        ? "text/html"
        : p.endsWith(".js")
          ? "text/javascript"
          : "text/css",
    );
    res.end(await readFile(p));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const port = server.address().port;
  browser = spawn(
    chromium,
    [
      "--headless",
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--disable-background-networking",
      "--no-first-run",
      "--no-default-browser-check",
      "--remote-debugging-port=0",
      "--user-data-dir=" + join(work, "chrome"),
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  const debug = await eventually(async () => {
    try {
      return (
        await readFile(join(work, "chrome/DevToolsActivePort"), "utf8")
      ).split("\n")[0];
    } catch {
      return null;
    }
  });
  const targets = await (
    await fetch("http://127.0.0.1:" + debug + "/json/list")
  ).json();
  ws = new WebSocket(
    targets.find((x) => x.type === "page").webSocketDebuggerUrl,
  );
  await new Promise((r, j) => {
    ws.addEventListener("open", r, { once: true });
    ws.addEventListener("error", j, { once: true });
  });
  let id = 0;
  const pending = new Map();
  const outside = [];
  ws.addEventListener("message", (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id) {
      const p = pending.get(msg.id);
      if (p) {
        pending.delete(msg.id);
        if (msg.error) p.reject(Error(msg.error.message));
        else p.resolve(msg.result);
      }
    } else if (
      msg.method === "Network.requestWillBeSent" &&
      !msg.params.request.url.startsWith("http://127.0.0.1:" + port) &&
      !msg.params.request.url.startsWith("data:")
    )
      outside.push(msg.params.request.url);
  });
  function send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const n = ++id;
      pending.set(n, { resolve, reject });
      ws.send(JSON.stringify({ id: n, method, params }));
    });
  }
  async function evaluate(expression) {
    const r = await send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (r.exceptionDetails) throw Error(r.exceptionDetails.text);
    return r.result.value;
  }
  const text = async (s) =>
    eventually(() =>
      evaluate("document.body.innerText.includes(" + JSON.stringify(s) + ")"),
    );
  const click = async (s) =>
    evaluate(
      "(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()===" +
        JSON.stringify(s) +
        ");if(!b||b.disabled)throw Error('button');b.click()})()",
    );
  const select = async (label, value) =>
    evaluate(
      "(()=>{const el=[...document.querySelectorAll('label')].find(x=>x.firstChild.textContent.trim()===" +
        JSON.stringify(label) +
        ").querySelector('select');el.value=" +
        JSON.stringify(value) +
        ";el.dispatchEvent(new Event('change',{bubbles:true}));})()",
    );
  const input = async (label, value) =>
    evaluate(
      "(()=>{const el=[...document.querySelectorAll('label')].find(x=>x.firstChild.textContent.trim()===" +
        JSON.stringify(label) +
        ").querySelector('input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el," +
        JSON.stringify(value) +
        ");el.dispatchEvent(new Event('input',{bubbles:true}));})()",
    );
  const size = async (width) =>
    send("Emulation.setDeviceMetricsOverride", {
      width,
      height: 820,
      deviceScaleFactor: 1,
      mobile: true,
    });
  await send("Network.enable");
  await send("Network.setBlockedURLs", { urls: ["https://*"] });
  await size(320);
  await send("Page.navigate", { url: "http://127.0.0.1:" + port + html });
  await text("模拟管理员登录");
  await click("模拟管理员登录");
  await text("没有库存记录或匹配项");
  await click("＋ 新增商品");
  await text("选择模板");
  await click("软饮");
  await select("选择模板", "orange-juice");
  await text("录入数量");
  await input("品牌（可选）", "Fixture");
  await input("录入数量", "2");
  await input("每瓶容量 ml（可选）", "500");
  assert.ok(
    await evaluate("document.documentElement.scrollWidth <= innerWidth"),
    "320px form overflow",
  );
  await click("保存商品");
  await text("商品已保存");
  await text("Fixture");
  await text("2 瓶 × 500 ml");
  await click("少量");
  await text("库存已确认更新");
  await text("2 瓶 × 500 ml");
  await size(430);
  await click("EN");
  await text("Manage stock");
  await click("＋ Add item");
  await click("＋ Custom ingredient type");
  await input("Ingredient name", "Fixture custom");
  await text("Save item");
  await click("Save item");
  await text("Item saved");
  await text("Fixture custom");
  assert.ok(
    await evaluate("document.documentElement.scrollWidth <= innerWidth"),
    "430px overflow",
  );
  await click("Sign out");
  await text("Simulate owner sign-in");
  assert.equal(
    await evaluate("document.body.innerText.includes('Fixture custom')"),
    false,
  );
  assert.deepEqual(outside, []);
  console.log(
    "Offline Chromium flow passed: empty list, filtered template, quantity/volume, grade, custom item, zh/en, 320/430px overflow, logout, no external traffic.",
  );
} finally {
  ws?.close();
  browser?.kill();
  if (server) await new Promise((r) => server.close(r));
  await wait(300);
  await rm(work, { recursive: true, force: true });
}
