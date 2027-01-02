# Product Requirements Document v1.1 — Homebar DIY
Baseline 2026-12-30. Read [decisions](../planning/DECISIONS.md) for merge rules and unresolved details.

## Vision
A mobile-first interactive home bar for the owner and friends: acknowledge actual supplies, recommend drinks, discover recipes through playful mixing, and manage gatherings and orders. Personal, non-commercial, only one owner/admin role initially. Homebar67 is the personal branding, not a centralized service. Each fork uses its own backend. No payment, commerce, public account directory, or centralized telemetry.

## Roles
Public viewers: catalog/inventory, quiz, DIY, authenticated anonymous submissions and their own submission status. Invited guest: all public features plus own session, preorders/live orders by state, own order history. Owner/admin: private management, data export and configuration. Default check-in OFF (optional security setting). Auth is distinct from authorization.

## Functional requirements (P0)
| ID | Requirement |
|---|---|
| FR-01 | Original first-person bar scene; clickable shelf, menu, bartender, shaker, bell, recipe notebook, event poster/sign, optional pass and jukebox placeholder; alternate text navigation, responsive art |
| FR-02 | Persistent per-browser anonymous identity, random bilingual nickname/avatar, edit/regenerate; language switch retains identity |
| FR-03 | Public inventory by item + ingredient, searchable/category filter, actual bottle sprites and details; admin full/low/out plus brand/ABV/private notes |
| FR-04 | Recipe library based on real inventory, approx. 50 drink target incl mocktails; canonical drink plus classic/easy versions, ingredients/quantities/steps, bilingual descriptions, tags, estimate ABV, allergens, cup, method, source, draft/publish/archive. Updates without code deployment |
| FR-05 | Dynamic menu shows published drinks; availability computed per version; prefer usable version, mark missing/substitutes and low stock; optional garnishes do not block preparation |
| FR-06 | Quick tag filtering and short bartender quiz, 70/30 taste/availability, hard filters incl confirmed 0.0%, all eligible results incl unavailable last; recommendation explanation |
| FR-07 | DIY choose all catalog ingredients incl absent, toggle only no proportions, animate shaker, exact/multiple/near/unknown matches, show real availability and detail; no stock changes |
| FR-08 | Every anonymous visitor may submit original/matched ingredient combination, optional name/note to Recipe Inbox; limit, sanitize, review; no automatic publication; owner edits amounts/method before publish |
| FR-09 | Single-cup order repeated as desired within session quota, note, variant, chosen substitutions, immutable snapshot; own status; administrator accept/complete/cancel; manual orders for oral requests, temporary no-auth visitor supported |
| FR-10 | Realtime queue and short local notification sound for incoming live or newly accepted preorders after administrator enables audio; visible fallback; no push promise |
| FR-11 | Publish multiple future Scheduled sessions with immediate preorder, manual Open (max one), Close/Archive; active and upcoming invitation-scoped display; no forced login or assigned meal times |
| FR-12 | Preorder missing ingredient allowed as preparation demand; edit/cancel before event, automatically accept on Open when authorized and craftable; retain unresolved preorders until host can accept, no guest activation; Closed auto cancels remaining reservations |
| FR-13 | Independent session link/QR and fallback PIN grants authorization automatically; revoke; optional check-in default off; default 5 cups per person overrideable; all order sources count, cancellation frees slot |
| FR-14 | Session prep: counts by drink/version, snapshot ingredient sums, low/out items, optional known quantities, gap only when comparable, prepared flag independent of stock |
| FR-15 | Admin dashboard on mobile and desktop: inventory, recipes, substitutes, orders, quick order, submissions, sessions, prep, membership/invite, theme/name/welcome, slogans and audio, export/cleanup |
| FR-16 | Independent GH Pages + Supabase Free installation, project brand configurable; public repo only generic code/demo/licensed assets; PWA add to home screen; no offline write |
| FR-17 | zh/en one-click switch, fallback/localized labels, no duplicate data identity; accessibility including labels/status, keyboard, reduced motion |

## MVP exclusions and roadmap
P0 final release scope above remains unchanged. Per [ADR-011](../adr/ADR-011.md), M1a implements a portrait navigation shell and four generic placeholder types only; its routes are not evidence of working business operations. Final FR-01/03 artwork waits until after M2/M3/M4 core flow, and is required before the M5 visual and M6 release gates. Desktop uses the same mobile portrait layout; no separate landscape scene. First release delivered via milestones, not all at once. P1: more animations, collectible recipe book, batch import/export beyond required backup, music display, theme expansion, per-person invitations, cross-device identity restoration, advanced stats. P2: multiplayer party games (not drinking-pressure mechanics), music/compatible speaker control subject to platform, exact inventory, multi-theme. No paid services, AI runtime, payments, full game engine, microservices, automatic scraping, or business SaaS.

## Quality and risks
Zero-budget free services may pause or change quotas. Design for graceful unavailable state and backup. Public inventory and image details intentionally visible: confirm assets safe to expose. Browser identity cannot identify a physical person, shared invite can be forwarded; owner accepts friction tradeoff. Safety guardrails include non-alcoholic options, allergen caveat and review of substitutions, no automated encouragement to drink. Scope is not performance proof. See [acceptance](../quality/ACCEPTANCE.md), [test plan](../quality/TEST_PLAN.md).
