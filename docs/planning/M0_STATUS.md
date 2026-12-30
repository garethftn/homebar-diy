# M0 工程基座 — 状态与验收证据

## Scope

Owner approved public homebar-diy, MIT attribution Homebar DIY contributors, M0 only. No Supabase project, authentication, business logic, real inventory/assets, invitations, order data, PWA service worker or paid service. The UI is intentionally only a generic setup notice. PWA/business/visual requirements remain later milestones.

## Local verification (2026-12-30)
- Node 24.24.0 (LTS); npm 11.21.3. Exact direct versions and npm lockfile. Install lifecycle scripts disabled.
- `npm ci --ignore-scripts`: PASS, 180 packages installed on Linux.
- `npm run check`: PASS (ESLint, Prettier, strict TS, Vitest 4/4, production build).
- `npm audit --json`: 0 reported vulnerabilities at audit date.
- `npm run audit:repo` and `npm run audit:artifact`: PASS; narrow patterns only, not a full security review.
- Local Vite preview HTTP: 200 for /homebar-diy/, built JS/CSS and hash URL. React render test asserts zero fetch calls and generic setup notice; no backend client or connection string in bundle. Browser execution, actual navigation/reload and screenshot checks are not yet proven: local Chromium executable missing; Playwright browser download was denied by network. Verify actual GitHub Pages in a real browser after remote deployment.
- `node scripts/sync-project.mjs OWNER/homebar-diy`: dry-run 7 milestones, 46 issues, 11 labels, stable dependencies and title consistency. Real import and API read-back verified all 7 milestones, 46 Issues and 11 project labels, including actual dependency references. See [GitHub records](GITHUB_ISSUES.md).
- Preliminary external Skill/source review: [audit](../references/M0_SKILL_AUDIT.md). No external skills installed or executed. Owner must approve project-local install if needed.

## External gate
The public [repository](https://github.com/garethftn/homebar-diy) is created with owner authorization and the initial documentation baseline is pushed. [PR #1](https://github.com/garethftn/homebar-diy/pull/1) contains the M0 scaffold. Main protection is verified: both unique checks, up-to-date branch, linear history, resolved conversations, PR required, administrators enforced, no force push or deletion. Approving-review minimum is temporarily 0 for a single-owner bootstrap; owner milestone review remains mandatory. Pages workflow source enabled and environment branch policy verified main-only. Target: https://garethftn.github.io/homebar-diy/ (not claimed live); remote CI and actual deploy/browser evidence must be verified before closing M0. Do not claim completion until all milestone gates and owner review. A failed gate does not authorize business development.

Free-tier references reviewed: [GitHub Pages workflow](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages), [GitHub-hosted runner billing](https://docs.github.com/en/actions/concepts/billing-and-usage), [protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches). Use public repository and standard runner only; no paid services or custom domain.
