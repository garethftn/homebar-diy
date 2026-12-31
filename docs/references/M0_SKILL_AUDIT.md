# M0 Skill & source audit / 外部来源审核（2026-12-30）

## Scope / 范围

HB-003 / HB-004: reviewed the 10 bundled project adapters, upstream candidate repositories, skill text, references, scripts, and metadata. No external Skill was installed, run, vendored, or granted access. The owner's M0 instruction is audit only. Any subsequent installation requires owner approval (project-local preferred), exact revision and another review, including the actual license and any dependency/tool permission. Remove the project-local copied directory to revoke an installation; never modify a user's global agent configuration without consent.

Method: GitHub public API resolved the listed refs to immutable commits and returned complete recursive trees. Downloaded 160 selected text/config/script/license/README/action-manifest files from those commits (decorative PNG/SVG assets excluded), verified each Git blob hash against the tree, reviewed main skill instructions, license/metadata and relevant references/scripts, and scanned the downloaded corpus for command execution, networking, credentials, privilege changes and production writes. This is a preliminary supply-chain/read-only assessment, not exhaustive semantic verification of every guideline, whole upstream application, binary or dependency. No upstream scripts were run.

## Bundled project skills

All 10 Markdown adapters have a name, description/trigger, required-reading paths, project workflow and exit gate; their referenced project documents exist. The adapters are repository-scoped instructions, not globally installed capabilities. No embedded executable script, dependency installer, token or elevated permission found.

| Adapter | Scope / disposition |
|---|---|
| homebar-project-workflow | milestone and owner gates; retained |
| homebar-open-source-reuse | source, exact revision and licensing; retained |
| homebar-deployment | zero-cost independent deployment; retained |
| homebar-react-implementation | React/Vite/strict TS implementation; retained |
| homebar-testing-release | QA and evidence; retained |
| homebar-frontend-design | original sample approval requirement at audit date; retained for M1/M3 with later [ADR-011](../adr/ADR-011.md) allowing M1a generic shell before M1b final art gate |
| homebar-pixel-assets | photo rights and original asset approval; retained for M1 |
| homebar-mixology-data | verified sources, rule constraints; retained for M2/M3 |
| homebar-session-orders | session/quota/state invariants; retained for M4 |
| homebar-supabase-security | RLS, least privilege and production approval; retained for M2 |

## Upstream candidates — not installed

| Candidate & pinned source | License evidence | Review decision / remaining gate |
|---|---|---|
| [supabase](https://github.com/supabase/agent-skills/tree/c9be0e931b7930f7d02126d04774d904c381e7d7/skills/supabase) v0.1.2 | repository MIT | Candidate for M2; scoped credentials, MCP OAuth, remote SQL/migrations and feedback/network steps need explicit authorization. Local-only examples; never implicitly connect an owner project or execute SQL against production. |
| [supabase-postgres-best-practices](https://github.com/supabase/agent-skills/tree/c9be0e931b7930f7d02126d04774d904c381e7d7/skills/supabase-postgres-best-practices) v1.1.1 | repository MIT and skill declaration | Candidate for M2, examples and guidelines only; application RLS, grants, audit, locking/transactions and negative tests take precedence. |
| [react-best-practices](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9eebe072fe1617bf19af957e942a97/skills/react-best-practices) v1.0.0 | MIT declaration in skill front matter; no repository-wide license file located | Reference only pending confirmation of redistribution notice; React client rules relevant; Next-specific rules and unfixed npx command not applicable. |
| [web-design-guidelines](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9eebe072fe1617bf19af957e942a97/skills/web-design-guidelines) v1.1.0 | no separate license found in audited directory | Reference only; bundled reference SHA-256 verified against its declaration. No moving-main download/update command. Verify distribution rights before copying. |
| [frontend-app-builder](https://github.com/openai/plugins/tree/e9ae26d8afef9899c8e7cf6b3d50b1755d337cf3/plugins/build-web-apps/skills/frontend-app-builder) | no explicit license found in audited directory | Use project golden-sample workflow as reference; no additional API key, paid runtime or provider/permission expansion. Reassess license and required tool capabilities before installation. |
| [playwright](https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/playwright) | Apache-2.0 plus NOTICE | Candidate, but wrapper runs unfixed npx package and guide suggests global latest installation. Do not execute wrapper; use reviewed pinned dependency / supported browser tools when appropriate. |
| [playwright-interactive](https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/playwright-interactive) | Apache-2.0 plus NOTICE | Not approved for this environment: asks for disabled sandbox and capability changes; refuse privilege expansion. Use isolated browser/QA alternative instead. |

No additional mixology/pixel-art skill verified; use original project adapters and reputable reference material with per-item rights checks.

## Application source reuse (reference only)

| Candidate | Reviewed commit | Root license | Decision |
|---|---|---|---|
| [Bar Assistant](https://github.com/karlomikus/bar-assistant/tree/6148d1935729ca44ec1a4e661ae6843df8013673) | 6148d1935729ca44ec1a4e661ae6843df8013673 | MIT | Analyze data concepts later. No code copied. |
| [Bar Assistant Public Data](https://github.com/bar-assistant/data/tree/5bad994720ebd6815b740d396a40885455ab115e) | 5bad994720ebd6815b740d396a40885455ab115e | MIT | Individual data, descriptions and images still require review; no data imported. |
| [Salt Rim](https://github.com/karlomikus/vue-salt-rim/tree/2806dba4d74c05d7a9f97193c1ec8c690328af5e) | 2806dba4d74c05d7a9f97193c1ec8c690328af5e | MIT | Vue/PWA patterns only; no implementation imported. |
| [OrderFlow](https://github.com/mrckurz/order-system/tree/ec1dcf8aeac05458bf446531b6428d07a90a2a75) | ec1dcf8aeac05458bf446531b6428d07a90a2a75 | MIT | Compare queue lifecycle later; do not assume authorization model fits. |

Individual source and data file licensing, dependency and code security checks are deferred until specific reuse is proposed. All new code in M0 is original engineering scaffold, not copied from these apps.

## GitHub Actions

Reviewed exact official action metadata, license and inputs (MIT repository license on each). Workflows pin commit IDs, do not persist checkout credentials, do not enable unreviewed caching, and separate trusted Pages deploy privileges from PR checks. This is action manifest/interface review, not exhaustive audit of the bundled JS implementation. Secondary Actions referenced by composite actions remain upstream-managed (upload-pages-artifact pins upload-artifact at ea165f8d65b6e75b540449e92b4886f43607fa02).

- actions/checkout v6: d23441a48e516b6c34aea4fa41551a30e30af803
- actions/setup-node v6: 249970729cb0ef3589644e2896645e5dc5ba9c38
- actions/configure-pages v5: 983d7736d9b0ae728b81ab479565c72886d7745b
- actions/upload-pages-artifact v4: 7b1f4a764d45c48632c6b24a0339c27f5614fb0b
- actions/deploy-pages v4: d6db90164ac5ed86f2b6aed7e0febac5b3c0c03e

Review date: 2026-12-30. Owner approval of future external Skill installation and exact scope remains pending. Update/revoke by reviewing and removing the project-local files and updating this register; never follow mutable upstream instructions blindly.
