# Engineering Specification v1.0 — Decision register
Baseline date: 2026-12-30. Confirmed unless noted. Versions refer to documentation, not shipped software.

| Domain | Decision |
|---|---|
| Product | Homebar DIY / Homebar67; private gatherings, public read-only catalog, publicly moderated submissions, non-commercial |
| UI | Mobile-first portrait, same layout scales/centers on desktop (no separate landscape scene); zh/en single-language switch; first-person interactive bar + quick nav; separate lightweight pages; independent notebook; efficient admin |
| Art | Underground retro bar; amber warm light vs blue-gray rain; original android; high-detail real-bottle sprites; hints on/hideable; random slogan library later; no auto music; flow-first generic placeholders; golden samples before final art batch |
| Catalog | Classic + easy variants, alcohol-free, substitutions, draft/review/publish, actual inventory determines initial recipes (about 50 target, not a gate) |
| Stock | full/low/out; brands separate from ingredients; no auto decrement; optional session quantities for prep |
| Recommend | all eligible drinks; hard exclusion/no alcohol; 70% taste + 30% availability; unavailable always last |
| DIY | all known ingredients incl out-of-stock, selection only, match candidates/near/unknown; actual availability; push idea; no unreviewed publication |
| Identity | Supabase Anonymous Auth, stable per browser, random nickname/avatar, editable without changing ID; no registration requirement |
| Session | multiple future, at most one open; Scheduled publishes preorder; manual Open; Closed stops writes to orders except existing queue; cancel unactivated; archived history |
| Invite | per-session shared link/QR + PIN; auto grant; revoke; optional check-in default off; separate per-session authorization |
| Orders | one cup each, repeated orders, manual activation, missing blocks activation; default 5 cap plus member overrides; cancel releases; manual orders incl temporary participant count to cap, admin may adjust cap |
| Admin | GitHub OAuth + server whitelist; order queue/sound, stock, recipes, substitutions, submissions, sessions, prep, settings, retention/export |
| Deploy | React/Vite/strict TS, CSS Modules/tokens, Supabase PostgreSQL, GH Pages + free tier, HashRouter, PWA no offline ordering, no paid runtime/API |
| Repo | homebar-diy public from M0; Chinese docs + bilingual README/deployment; separate private data; MIT code/independent data and art license |
| Engineering | milestone gates; M0 deploy placeholder; M1a functional shell before M2/M3/M4, M1b final art before visual release gate; external mature Skills first, project adapters; audited source/data reuse; ask user at dependency gates |
| Retention | private order history default 180 days with admin export/cleanup |

## Clarifications / decisions not yet made
- **Manual orders**: confirmed admin can add verbal orders for existing/temporary visitors and count against quota; admin adjusts quota rather than bypassing it. Proposed default accepted (or pending), optional unnamed Walk-in member, shortage exception, and temporary participant lifecycle discussed but not explicitly locked. Safe defaults until confirmed: pending, named or existing/temporary participant, no shortage override, session-local participant. Ask before adding optional behaviors. No direct admin quota bypass.
- **Session drafting**: support draft publication as design option; public Scheduled begins on explicit publication. Cancellation of events is a prior design proposal; retain history, block orders and record reason. Do not require draft/cancel UI before agreeing; default implement safe transitions, canceled represented as terminal status if approved.
- **Order expiration**: latest decision is automatic cancellation of remaining reserved orders on Closed with reason SESSION_CLOSED_NOT_ACTIVATED (not separate expired status), preserving history.
- **Slogan library, exact brand images, real inventory, initial recipe set and per-asset licenses**: await owner input; generic demo data only.
- **Exact score rubric for taste dimensions/ties, rate limit thresholds, budget metrics, typography and visual quality score**: engineering defaults suggested in specs, adjust by evidence; only 70/30 and unavailable-last are locked.
- **Retention mechanics**: 180 days is confirmed; use terminal orders after close, no active order purging. Confirm export/automatic cleanup schedule and privacy notice before production.
- **Security**: shared invite can be forwarded; no guaranteed physical presence when check-in off. Proposed caps, rotation and thresholds are defaults not guarantees.
- **Environment/owner**: GitHub account name/ownership, canonical admin account IDs, Supabase region and actual credentials not supplied; no assumptions or real endpoints in package.

## M0 owner confirmation (2026-12-30)
- Public repository creation authorized, MIT attribution confirmed as Homebar DIY contributors.
- M0 is limited to engineering scaffold, Skill audit, planning metadata and blank Pages deployment. No business functionality.
- Generic placeholder brand: Homebar DIY; no private instance connection. External Skills audit only; installation needs a separate scope decision.

## Owner-approved update (2026-12-31) — flow first
- Owner confirmed Pages can be opened and asked to proceed. Remote M0 evidence and outstanding checks are recorded in [M0 status](M0_STATUS.md); this is authorization for functional preparation, not blanket completion of all tests.
- The previous V01 bar sample is not a visual standard. Approved broad pixel-art direction and bottle reference work remain usable only in their approved scope; private photos/branded assets are not public assets.
- Reuse exactly four generic visual types initially: bottle, cocktail glass, shaker, ingredient. No batch artwork or separate landscape scene. Mobile portrait proportions remain on desktop, with centered responsive scaling and usable scrolling for tool pages.
- M1 is split into internal slices M1a (HB-010–012: shell/tokens, routes, placeholders and source registration) and M1b (HB-007–009: final art after core flow). Retain seven remote milestones and original HB/GitHub issue IDs. Sequence: M0 owner authorization → M1a review → M2 security/data → M3 visitor flow → M4 party/order flow → M1b golden samples and rights review → M5 final quality/visual gate → M6 release. All existing security gates and owner reviews remain mandatory. See [ADR-011](../adr/ADR-011.md).
