# Sitemap v1.0
Routes logical; GitHub Pages HashRouter means actual path e.g. /homebar-diy/#/menu. No extra entry page required. Hotspot labels visible by default and hideable; bottom nav always exposes common tools; home/back available.

| ID | Logical route | Page | Key contents |
|---|---|---|---|
| G01 | / | Interactive Bar | scene hotspots, avatar, bar status, event entry, optional slogan, jukebox placeholder |
| G02 | /menu | Menu | all published drinks, search, tags, stock and zero-alcohol filter |
| G03 | /menu/:id | Drink detail | version switch, ingredients, method, stock, substitutions, order/preorder context |
| G04 | /shelf | Shelf | categorized actual items and stock |
| G05 | /shelf/:id | Item detail | bottle, stock, type, related drinks, brand ABV |
| G06 | /taste | Recommendation | quick tags or quiz |
| G07 | /taste/quiz | Quiz | bartender dialogue, back and skip |
| G08 | /taste/results | Results | scores/explanations, unavailable group bottom, detail |
| G09 | /mix | Mix Lab | searchable all ingredients, tray, shaker, match result, push |
| G10 | /orders | My Orders | event selector, quota, reserved/activate, live statuses, next drink |
| G11 | /orders/:id | Order detail | snapshot, note, status timeline, cancel if permitted |
| G12 | /notebook | Notebook | link recipe browser, My submissions |
| G13 | /notebook/submissions | Own submissions | state and original selection |
| G14 | /events | Events | own authorized events incl multiple upcoming |
| G15 | /events/:id | Party detail | time/status, limits, pass, preorders |
| G16 | /join | Accept invite/PIN | validation, neutral error, integrate OAuth-safe routing |
| G17 | /check-in | Optional check-in | only when owner enables it |
| G18 | /pass | Party Pass | current grant, quota, invite-scoped state |
| G19 | /profile (or sheet) | Guest settings | editable nickname/avatar, zh/en and hints |

Quick navigation: Menu, Shelf, Taste, Mix, Orders; return home via header logo/back. Notebook (physical book), events (poster/sign), pass/profile accessible from header/menu. Public visitors don't see private event names/time. Home prioritizes authorized open event else nearest authorized scheduled; public only boolean generic status.

| Admin route | Function |
|---|---|
| /admin/login | GitHub OAuth and allowlist check |
| /admin | overview and quick operations |
| /admin/orders | queue / reserved / history, Quick Order sheet |
| /admin/inventory | item list and editor, upload pixel assets |
| /admin/recipes | drafts, variants, publish, archive |
| /admin/substitutions | approved replacement mapping |
| /admin/inbox | moderated suggestions |
| /admin/sessions and /admin/sessions/:id | future/current/past, settings and status |
| /admin/sessions/:id/preparation | prep |
| /admin/sessions/:id/guests | members, temporary guest, quota, revoke/check-in |
| /admin/sessions/:id/invitations | link/QR/PIN, rotate/revoke |
| /admin/settings | branding, labels, slogan, audio, configuration |
| /admin/data | backup/export/cleanup instructions |

Admin may combine routes into tabs while preserving direct access and clear state. OAuth callback at Pages base path (no hash), exchange PKCE then route to admin; no genuine login data in public build.
