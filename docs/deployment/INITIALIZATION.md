# M0 Initialization guide / 工程启动
此包不是运行端代码。解压到新目录，先读 README、AGENTS、DECISIONS、USER_INPUTS。不要覆盖现有仓库。M0 runs after owner confirms repository access and scope.
 
## 1. Owner actions / 用户输入
- Provide GitHub account or organization name; check availability of public repository homebar-diy. Authorize repository creation or create it manually; no password/token in chat.
- Select trademark-neutral default bar brand for public seed (Homebar67 is owner's private configuration); confirm copyright/license attribution.
- Confirm temporary guest/quick-order pending options only before M4. Inventory photos needed for M1 visual bottle samples/M6 content, not M0.
 
## 2. Repo bootstrapping / 仓库准备
Copy this documentation pack into an empty repository directory, review license and all generic data. Initialize git with main and first docs-only commit (e.g. git init -b main; git add README.md AGENTS.md docs .agents .github design data LICENSE* etc; review staged list; commit "docs: establish engineering baseline"). Create public repo through authorized GitHub UI/CLI after confirming account, set remote and push. No app data or secrets. If using gh CLI, verify installed/authenticated; use CLI's login flow rather than asking for credentials in chat.
Create labels and milestones from docs/planning/ROADMAP.md; create issues from docs/planning/issues/ and issue-index.json after reviewing dependencies and priorities. Stable HB IDs are planning IDs, actual GitHub Issue numbers assigned later; don't assume equal. Link actual issue/PR/milestone records. Configure main PR review/status checks, minimal branch rules, issue template and PR template; where free plan permits branch protection. Never claim these settings already enabled.

## 3. M0 code scaffold — later, not included
Use current supported Node LTS and npm, verify versions, pin lockfile. Initialize React/Vite/TS template in a scratch directory or nonempty repo safely (avoid overwriting docs); configure strict TS, CSS Modules/tokens, HashRouter, Vite base path, minimal visible placeholder "Homebar DIY / setup required" and generic brand. Add lint/types/tests/build, no business or backend calls yet. Configure Pages build workflow after actual project files exist, then publish placeholder using public GitHub Pages Actions. First URL https://<owner>.github.io/homebar-diy/ (example not actual). Do not publish private inventory/assets. Confirm URL reload, base path and no backend call without config. 
Setup Supabase before M2 (may defer until then): create free project and isolated local CLI, GitHub OAuth callback/whitelist, enable anon, configure specific URLs. Follow DEPLOYMENT.md. Do not paste credentials to chat or git. Ask owner to complete account steps if tools/access unavailable.

## 4. Skill installation
Prefer upstream mature skills as registered. At HB-004 review license, entire pinned skill directory and references/scripts, capability requests; install approved specific versions in project scope or supported personal environment if requested, with safe rollback. Project adapters included now are Markdown, not installed global Skills. Do not run installer before review.
 
## 5. Milestone review
M0 evidence: public repo or approved local fallback, docs files tracked, issues/milestones created, baseline tests and placeholder Pages deploy successful; account action blockers listed. Ask owner to review before M1/M2. No hidden charges, no precious secrets, no unconfirmed business code.
