# Source/reuse register (2026-12-30)
Research sources verified through public repository/documentation search; no dependency/source downloaded or license import performed. Prefer reuse where fit and permitted. Review exact commit, individual files, license/attribution, compatibility, security and cost before importing. Do not blindly fork a mismatched full app.

| Source | Reuse candidate | Decision/status |
|---|---|---|
| [Bar Assistant](https://github.com/karlomikus/bar-assistant), [docs](https://docs.barassistant.app/) | ingredient maps, versioned catalog, inventory match/substitution, preparation and estimates | analyze upstream code; reimplement in TS/SQL where necessary; check exact current license before code import |
| [Bar Assistant Public Data](https://github.com/bar-assistant/data), [schema](https://github.com/bar-assistant/data/blob/v5/schema.json), [license](https://github.com/bar-assistant/data/blob/v5/LICENSE) | normalized cocktail/ingredient slugs, JSON validation and generic candidate seed | MIT notice visible at v5; check revision/item rights, images separate; prioritize permitted structured data filtered to owner's inventory |
| [Salt Rim](https://github.com/karlomikus/vue-salt-rim) | static PWA with recipe browse, QR and localized UI | MIT noted in repo; Vue not direct React drop-in; extract behavior patterns, compatible utility code only after review |
| [OrderFlow](https://github.com/mrckurz/order-system) | event queue, mobile ordering and PWA; compare lifecycle and recovery | architecture differs; inspect exact license and flow, not assume source rights or use payment features |
| [Supabase agent-skills](https://github.com/supabase/agent-skills) | official Auth, RLS/Postgres patterns | skill review and pin at M0 |
| [Aseprite](https://www.aseprite.org/), [Lospec](https://lospec.com/), [Game UI Database](https://www.gameuidatabase.com/) | pixel grid, palette and UI reference | teaching/reference only; no copying proprietary game sprites/UI |
| [Kenney](https://kenney.nl/assets), [OpenGameArt](https://opengameart.org/), [itch.io pixel assets](https://itch.io/game-assets/tag-pixel-art) | generic licensed icons and props | confirm CC0/compatible individual license, usable resolution; no paid pack at €0 budget; no re-distribution restricted asset pack |
| [IBA](https://iba-world.com/), [Make Me A Cocktail](https://makemeacocktail.com/) | educational recipe reference, practical filtering | cite facts/recipes with original prose, inspect terms; no wholesale images/text scraping |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [web.dev](https://web.dev/), [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/), [NN/g](https://www.nngroup.com/) | touch, accessibility, visual/user testing | guidelines not exact appearance |
| [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/), [Playwright](https://playwright.dev/) | security and testing | apply relevant checks; no certification claim |

Prior visual references: Blade Runner 1982/2049 and derivative retro sci-fi art, Probably Stolen – Cyberpunk Shopkeeper Sim, VA-11 Hall-A. Purely broad aesthetic study: original scene, original character, no exact assets, music or mark reproduction. 
Prior suggested small paid sprite packs may not permit raw redistribution and have insufficient detail. Do not buy (zero budget). AI-assisted golden samples + CC0/free verified utility assets as needed; generated assets still require rights review. Real photo transformations private by default. No final third-party import yet.
 
## Import gate
Inspect upstream commit/license and file metadata; note third-party dependencies and assets; estimate integration vs new implementation; preserve compatible parts with source SHA and notice; test business rules and security independently; record outcome in THIRD_PARTY_NOTICES.md. If license absent/ambiguous, reference idea only and implement independently. When reuse affects scope/style/cost, ask owner. Never include potentially private upstream test data. 
