# CI/CD design v1.0 (not executable yet)
Planned workflows after scaffolding:
| Workflow | Trigger | Jobs and constraints |
|---|---|---|
| CI | pull_request, push main | checkout trusted SHA, pinned Node/npm ci; lint, format check, TypeScript, unit tests, build; local DB migrations/pgTAP + isolated Playwright tests when implemented; no production secrets |
| Deploy Pages | trusted main successful CI; manual controlled re-run | build same verified revision using *only* own public config, verify expected base path/no known private data, upload dist, deploy Pages environment with least-privilege pages/id-token; record URL/commit |
| Security | PR and scheduled/manual | lockfile audit, secrets scan, license review; actionable findings and documented waivers |
| DB migrations | owner explicitly approved manual | backup and dry run on test, validate constraints/RLS, deploy migration only after proof and approval, post-check; separate from frontend deploy |

No live YAML until M0 code exists; otherwise false green workflows. Pin Actions commit SHA, avoid untrusted PR scripts with secrets; no pull_request_target executing fork content. GitHub Pages artifact is public: VITE_* exposed; no service role key or OAuth secret. Default branch protection required checks where supported, squash merge, no force push. Deployment concurrency group to avoid out-of-order releases; rollback frontend to previously good commit, migrate compatible forward fixes. Store tests/screenshots redacted and never real user data. Check free quotas, no charge escalation.

## M0 implementation
The scaffold defines `.github/workflows/ci-pages.yml` and `.github/workflows/security.yml`. Checks use pinned Actions, Node from .nvmrc, npm ci with lifecycle scripts disabled, lint, formatting, strict TS, tests, build, limited secret-pattern scan and npm audit. The successful trusted main build alone uploads dist then deploys (PRs check only); security audit separately runs on PR/manual/weekly. Actual repository settings, CI and deployment evidence are recorded in [M0 status](../planning/M0_STATUS.md).
