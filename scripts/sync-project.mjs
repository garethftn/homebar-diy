// Reviewed, explicit GitHub project metadata bootstrap. No credentials in arguments or files.
// Usage: node scripts/sync-project.mjs OWNER/homebar-diy [--apply]
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const [, , repo, mode] = process.argv;
if (
  !repo ||
  !/^[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+$/.test(repo) ||
  (mode !== undefined && mode !== "--apply") ||
  process.argv.length > 4
) {
  throw new Error("Usage: node scripts/sync-project.mjs OWNER/REPO [--apply]");
}
const issues = JSON.parse(
  readFileSync(resolve(root, "docs/planning/issue-index.json"), "utf8"),
);
const milestones = [
  ["M0", "工程基座与首次部署"],
  ["M1", "视觉黄金样本"],
  ["M2", "数据与认证基座"],
  ["M3", "访客公开体验"],
  ["M4", "聚会、订单与后台"],
  ["M5", "测试、发布准备"],
  ["M6", "Homebar67 上线及维护"],
];
const seen = new Set();
const labels = new Set();
for (const issue of issues) {
  if (
    !/^HB-\d{3}$/.test(issue.id) ||
    seen.has(issue.id) ||
    !milestones.some(([id]) => id === issue.milestone) ||
    !issue.dependencies.every((id) => seen.has(id))
  ) {
    throw new Error(`Invalid issue metadata/dependency order: ${issue.id}`);
  }
  seen.add(issue.id);
  for (const label of issue.labels) labels.add(label);
  const md = readFileSync(
    resolve(root, `docs/planning/issues/${issue.id}.md`),
    "utf8",
  );
  if (!md.startsWith(`# ${issue.id} — ${issue.title}\n`)) {
    throw new Error(`Issue document/index mismatch: ${issue.id}`);
  }
}
if (issues.length !== 46 || milestones.length !== 7)
  throw new Error("Unexpected planning counts");

console.log(
  `Plan: ${repo}: ${milestones.length} milestones, ${issues.length} issues, ${labels.size} labels`,
);
for (const [id, title] of milestones) {
  console.log(
    `${id} ${title}: ${issues.filter((issue) => issue.milestone === id).length} issues`,
  );
}
if (mode !== "--apply") {
  console.log("Dry run only. No GitHub network requests or mutations.");
  process.exit(0);
}

function gh(args, input) {
  return execFileSync("gh", args, {
    cwd: root,
    encoding: "utf8",
    input,
    stdio: [input ? "pipe" : "ignore", "pipe", "inherit"],
    maxBuffer: 8 * 1024 * 1024,
  });
}
function api(path, data) {
  return JSON.parse(
    gh(
      data ? ["api", "--method", "POST", path, "--input", "-"] : ["api", path],
      data ? JSON.stringify(data) : undefined,
    ),
  );
}
function list(path) {
  // Stream JSON records across pages; compatible with older gh releases without --slurp.
  const result = gh(["api", "--paginate", path, "--jq", ".[] | @json"]).trim();
  return result ? result.split("\n").map((line) => JSON.parse(line)) : [];
}
const remote = api(`repos/${repo}`);
if (
  remote.full_name.toLowerCase() !== repo.toLowerCase() ||
  remote.private ||
  remote.archived ||
  remote.default_branch !== "main" ||
  !remote.has_issues
) {
  throw new Error(
    "Expected the explicitly selected active public repository with main and Issues enabled.",
  );
}
const existingLabels = new Set(
  list(`repos/${repo}/labels?per_page=100`).map((v) => v.name),
);
for (const name of labels) {
  if (!existingLabels.has(name)) {
    api(`repos/${repo}/labels`, {
      name,
      color: name.startsWith("milestone:")
        ? "5367A5"
        : name.startsWith("priority:")
          ? "B65D3C"
          : "D4C5A9",
    });
  }
}
const existingMilestones = list(
  `repos/${repo}/milestones?state=all&per_page=100`,
);
const milestoneNumbers = new Map();
for (const [id, title] of milestones) {
  const match = existingMilestones.find(
    (v) => v.title === id || v.title === `${id} — ${title}`,
  );
  const result =
    match ?? api(`repos/${repo}/milestones`, { title: id, description: title });
  if (result.state !== "open")
    throw new Error(`Milestone ${id} is not open; review manually.`);
  milestoneNumbers.set(id, result.number);
}
const existingIssues = list(
  `repos/${repo}/issues?state=all&per_page=100`,
).filter((v) => !v.pull_request);
const numberById = new Map();
for (const issue of issues) {
  const title = `${issue.id} — ${issue.title}`;
  const matching = existingIssues.filter((v) =>
    v.title.startsWith(issue.id + " "),
  );
  if (
    matching.length > 1 ||
    (matching.length === 1 && matching[0].title !== title)
  ) {
    throw new Error(
      `Existing issue conflicts with ${issue.id}: inspect manually.`,
    );
  }
  if (matching.length === 1) {
    if (
      matching[0].milestone?.number !== milestoneNumbers.get(issue.milestone)
    ) {
      throw new Error(
        `Existing milestone differs for ${issue.id}: inspect manually.`,
      );
    }
    numberById.set(issue.id, matching[0].number);
    console.log(`${issue.id}: existing #${matching[0].number}`);
    continue;
  }
  const doc = readFileSync(
    resolve(root, `docs/planning/issues/${issue.id}.md`),
    "utf8",
  );
  const body = doc
    .split("\n")
    .slice(1)
    .join("\n")
    .replace(
      /^- 前置任务：.*$/m,
      `- 前置任务：${issue.dependencies.map((id) => `${id} (#${numberById.get(id)})`).join(", ") || "无"}`,
    )
    .replace(
      /\]\(\.\.\/\.\.\/quality\//g,
      `](https://github.com/${repo}/blob/main/docs/quality/`,
    )
    .replace(
      /\]\(\.\.\/DECISIONS.md\)/g,
      `](https://github.com/${repo}/blob/main/docs/planning/DECISIONS.md)`,
    );
  const created = api(`repos/${repo}/issues`, {
    title,
    body: `<!-- stable-id: ${issue.id} -->\n${body}`,
    labels: issue.labels,
    milestone: milestoneNumbers.get(issue.milestone),
  });
  numberById.set(issue.id, created.number);
  console.log(`${issue.id}: created #${created.number}: ${created.html_url}`);
}
console.log("Issue mapping (actual GitHub numbers):");
console.log(JSON.stringify(Object.fromEntries(numberById), null, 2));
