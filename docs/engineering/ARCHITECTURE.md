# Architecture v1.0
Engineering baseline: React + Vite + strict TypeScript, CSS Modules + tokens + original accessible primitives, GitHub Pages + Supabase Free. Zero spend, no paid domain/running AI. Independent single-bar instance per clone.

## System
```mermaid
flowchart TD
  G[Guest browser] --> F[GitHub Pages React PWA]
  A[Owner browser] --> F
  F -->|HTTPS publishable key + verified JWT| S[Supabase Auth / Data API / RPC / Edge]
  S --> P[(PostgreSQL)]
  S --> R[Realtime authorized reads]
  S --> O[Storage]
  R --> F
```
Only static frontend on Pages. All privileged decisions backend; no server functions on Pages. Public catalog reads via safe projections, pure taste/DIY on client, server recomputes selected recipe/availability and all write rules. Supabase Realtime invalidates queries; reconnect fetches canonical state. No monorepo or game engine. No hidden fallback to Homebar67.

## Layers
src/app (providers/routes), components/ui/layout/pixel (reusable), features (bar-scene, inventory, menu, recommendation, mix-lab, notebook, identity, sessions, orders, admin), domain (pure logic/types), services (Supabase adapter and API contracts), i18n (zh/en), styles (tokens), config, tests. Use React Router HashRouter; Vite base path determined from deploy repo; use BASE_URL for assets/manifest/scope. OAuth redirects to exact base URL (not hash) and PKCE callback exchange; then navigate. Explicit allowlist for redirect destinations. PWA app shell/public cache, no auth/order/admin API persistent cache or background sync. Don't treat local storage as trusted roles. CORS restricted for Edge browser access but never rely on it for auth. Use CSP where possible via meta for static, no unsafe HTMl, validate inputs.

## Dependencies (proposed, versions pinned in M0)
Node supported LTS, npm lockfile, React, React Router, TanStack Query, Supabase JS, i18next, Zod, Lucide, optional lightweight React Hook Form; CSS Modules (no Tailwind default), CSS transitions, vite-plugin-pwa; ESLint, Prettier, Vitest/Testing Library, pgTAP/Supabase CLI, Playwright, axe-core. Choose supported release at initialization; audit compatibility and licenses. No paid dependencies, no Redux/3D/AI runtime. External Skills per registry.

## Runtime config and isolation
- public instance runtime configuration built from repository-specific values; URL + publishable key only. Missing config => no network connection; initialization notice, optional generic demo with no writes clearly labeled. Production OAuth secret, service-role key and DB password server only; never VITE_*.
- Per-instance unique Auth settings, storage, database and secrets. Generic seeds/manual import independent. No central account/telemetry. Same browser on multiple github.io subpaths: explicit instance-specific Auth storage key and SW scope, reset on config mismatch; origin-level trust caveat (same origin can access JS storage; owners deploy distinct origins for strong client isolation).
- GitHub OAuth proof only authentication; administrator server whitelist verified stable GitHub provider identity mapped to UID. No automatic first account. Guest identities per browser; preserve guest orders if admin login replaces current credential not silently merge accounts.
- Free host can pause/limit; fail closed, visible offline state, restore before event and export. Verify current pricing in M0 before deployment; no automatic paid upgrades.

## Security and operations
See SECURITY.md and DATA_MODEL.md. Transaction locking and idempotency, explicit RLS grants, no exposed private tables/views, storage ACL, signed ephemeral invitations, rate limits, test direct API. Backups private local, restore to isolated project. 180-day retention default terminal orders, export before cleanup, don't purge active. Manage migration versions deliberately. Deployment tests second fresh instance and OAuth callback path. Update ADR before changing hosting/database.
