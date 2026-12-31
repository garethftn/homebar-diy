# Design System v1.0 — Analog Future
Approved target art direction (not approval of V01 scene as a standard): Cozy Cyberpunk + Minimal Pixel, original high-detail pixel bar. Homebar67 brand configurable per instance. Underground retro small bar, amber interior, blue-gray rainy window, subtle mechanical android bartender. No fixed slogan; optional random library later. References are mood research only (not copies of protected art/UI).

## Delivery slices
M1a: plain dark portrait shell, tokens, accessible navigation and four generic reusable code-backed visual types; no scene or final art dependency and no real data/actions. Desktop centers/scales the same mobile stage rather than another landscape layout. Functional tool pages scroll vertically within a mobile-width frame; retain native readable text sizing and touch targets. M1b after M4: replace generic placeholders with approved original artwork without changing the validated flow.

## Tokens
| Token | Value | Role |
|---|---|---|
| bg | #141719 | graphite app background |
| surface | #22292D | panel |
| surface-raised | #303A40 | tool area |
| border | #465257 | panel hairline |
| text | #E7E0D2 | body |
| muted | #A3ADA9 | secondary |
| accent | #E2B477 | amber |
| copper | #B96F49 | environmental accents |
| rain | #718DA8 | cool ambient |
| oxide | #86B6A0 | availability/positive |
| brass | #A48B60 | prop |
| violet | #8C789F | sparse ambient |
| substitute | #AFA0CB | alternative |
| danger | #D08279 | unavailable/errors |

Base from Phase 3; later small mockup shade variations are not separate themes. Color tokens configurable but enforce semantic contrast. Use icon + text + color for states. Pixel titles (candidate Pixelify Sans), readable Chinese Noto Sans SC/system, English body system, IBM Plex Mono for quantities. Verify licenses and subset fonts before bundling, avoid external calls. Display 28–36px, page heading 22–26, body 14–16, labels 12+ (not tiny text as primary controls). Spacing 4px grid (8/12/16/24/32), 16px page inset, 2–6px corners, 1–2px borders, 48px primary CTA, 44px target touch, bottom nav 64px + safe area. 390x844 design baseline; min 320 CSS px, test 320/360/390/430 and desktop; wrap bilingual content; no horizontal scroll.

## Page layout and components
| Screen | Composition / primary action |
|---|---|
| Bar | immersive portrait background + layered objects; header brand/status/profile, optional slogan, short dialogue, accessible hotspots + five nav |
| Shelf | two-column recognizable object grid, category filter, search, stock badge on each; item detail |
| Menu | slim list with drink thumbnail, text, flavors, strength/availability, filters; click details |
| Detail | drink hero image, variant toggle, ingredient rows, substitution warning, method, allergens/ABV estimate, sticky order/preorder CTA |
| Taste | compact dialogue portrait, questions, progress, back, skip; ranked list reasons and availability |
| Mix | searchable ingredient grid, selected tray, shaker, resolved match candidates, detail and submission |
| Orders | member pass/quota, session selector, split reserved/active/history, per-item activation, repeat order |
| Notebook | submission list/status, push from DIY; browse catalog reused |
| Party | authorized event info/pass, join or PIN sheet, optional check-in |
| Admin | efficient dark tool dashboard, queue prioritized, Quick Order sheet, large accept/complete actions; same compact portrait navigation on desktop/mobile |
| Prep | drink count, grouped ingredient demand, low/out, optional amount, non-comparable gap unknown |

Component contracts: SceneHotspot (accessible name/focus/route); PixelItem (asset/fallback/name/alt); InventoryCard; DrinkCard; StockIndicator; RecipeSwitch; IngredientRow; FlavorTag; DialoguePanel; MixTray; ShakerControl; OrderCard; GuestAvatar; PartyPass; TerminalToast; BottomNavigation; QuickOrderSheet; EventCard; PrepTable. All use token-based CSS Modules and reusable primitives; no generic SaaS template or external large UI framework. Use standard accessible input/button semantics. Focus visible; keyboard/focus restoration for overlays; reduced motion; zoom and text scale. Hotspots not dependent on hover; label toggle retains accessible names.

## Interaction states
| State | UI response |
|---|---|
| default/focus/pressed/selected/disabled | use restrained 1–2px border/brass focus ring and semantic text; selected tray state independent of stock |
| loading | skeleton or short progress, controls disabled while mutation, not fake values |
| empty/error | actionable text and retry/back; no decorative filler |
| public vs invited | public browse/submit; disabled order with invitation explanation |
| Scheduled/Open/Closed | preorder/action/disabled labels follow session; missing preorder allowed |
| insufficient stock | show missing/substitution, never hide all catalog |
| quota full | show cap and remaining; no creating new order |
| check-in | only prompt when enabled for Open |
| network unknown | explicit unknown result + refetch/retry same id; do not treat as success |
| submitted suggestion | pending review |
| rejected/expired | show reason and action; no private data leakage |
| realtime reconnect | show sync info, refetch and dedupe sound |

Motion: press 100ms, transitions 160–220ms, ingredient highlight 120ms, shaker 500–800ms, reveal 300ms, toast 200ms; static background, reduced-motion alternative. Local short neutral sound for new active queue, user unlock required. No autoplay background music.

## Performance targets
Initial JS compressed ≤250 KB; scene ≤800 KB; total first screen ≤1.5 MB (stretch earlier 1MB); LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 in documented test environment; targets not measured. Lazy routes and noncritical assets, nearest-neighbor pixel rendering when appropriate, transparent PNG/lossless WebP, no video/game engine. See QA plan. WCAG AA contrast target, no status by color alone. M1a verifies shell readability, scaling and navigation with generic placeholders; M1b/M5 final visual acceptance uses approved golden samples and user review, not automated aesthetics score alone.

## M1a layout revision (2026-12-31)
Owner requested a clearer, more restrained interface. The temporary bar home prioritizes the menu as a single prominent entry, a compact three-tool row (shelf, taste, DIY), and secondary notebook/admin links. Five persistent navigation links cover home, menu, shelf, DIY and orders. Keep one unconfigured status per screen, one actionable entry per function group, and no dead action controls, redundant labels, nested borders or decorative effects. The four generic pixel assets are navigation illustrations, not inventory or recipes. Detail placeholders explain what will become available without exposing forms or mutations. Final immersive bar art, scene hotspots and business functionality remain deferred under ADR-011.
