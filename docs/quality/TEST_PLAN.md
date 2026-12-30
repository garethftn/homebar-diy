# Test Plan v1.0
No tests executed: specifications only. M0 configure lint, strict TS, fixtures, CI; M2 database local CLI/pgTAP, M3 UI/E2E, M4 multi-user orders, M5 full release matrix.
| Layer | Tests |
|---|---|
| unit Vitest | availability all stock states, substitution compatibility, optional ingredients, recommendation 70/30 and unavailable-last, hard filters, DIY exact/multi/near, prep quantities/units, locale, status and quota |
| component RTL/axe | keyboard/focus, touch and overlays, empty/loading/error, inventory semantics, selected vs stock, quiz back, disabled CTA, locale text |
| database pgTAP/local | RLS grants/projections, whitelist, verified members/temp participants, single Open, state transitions, UUID FK checks, snapshot revision, concurrency, idempotency, rate limit, retention |
| integration | actual Supabase local isolated project, invite redeemed/rotated/revoked, queue realtime, storage permissions, admin create manual, draft review/publish, cleanup and restore |
| Playwright | two browsers/identities invite/preorder/open/activation, quota and manual orders, guest history isolation, close; mobile viewport and desktop, both locales |
| visual | screenshot at 320/360/390/430 & desktop, compare approved golden sample, contrast and focus, real object readability; no image screenshot substitute for actual UI |
| deployment | Pages base path/routes/reload, OAuth PKCE redirect, PWA scope/install, offline orders disabled, missing config fail closed, independent second instance, free-plan limits |
| performance | test documented browser/CPU/network, compressed build budget, LCP and CLS, measure INP where real interactions possible; distinguish lab and real values |

Fixtures generic: two guests, one admin, one unlisted OAuth user, two events (future, open), one temporary member, cap 1 race, required/optional ingredients, alternative and unavailable, verified mocktail/unknown ABV, two published revisions/snapshot. No personal data. 
Execution gate: on PR npm ci, lint/format/typecheck/unit/build; database migrations+pgTAP in local isolated test, E2E with mock or local backend as suitable plus real integration tests at release; scan secrets/dependencies. Aim high (90% core pure domain coverage proposed), security specific negative cases required independent of %.
Evidence per issue: exact commit/test command/environment, observed outcome, screenshots/trace/test log (redact secrets), skipped tests and rationale. M5 real iOS Safari/Android Chrome if devices available, otherwise emulation and owner device test explicitly requested; no false claims. 
