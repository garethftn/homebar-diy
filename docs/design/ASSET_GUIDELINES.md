# Asset Guidelines v1.0
No final images approved for the public repository. M1a uses four generic code-backed types (bottle / cocktail glass / shaker / ingredient), with no separate artwork dependency. Reuse these across page placeholders; no private data, photo metadata, brand marks, V01 scene or unlicensed art. Source code and reuse scope must be traceable. All quantities below describe M1b and later final art planning only; not M1a requirements. Values are suggested source canvas sizes, not required CSS dimensions.

| Asset | Base grid | Quantity planning | Notes |
|---|---|---:|---|
| mobile scene | 360×640 | 1 | portrait composited |
| desktop scene | same 360×640 portrait grid | 0 additional | same scene scaled proportionally, no landscape composition |
| interactive props | 96×128 or 48×48 | 10 | menu/book, shaker, bell, sign, poster, terminal, jukebox |
| bartender portrait/half | 128×128 / 192×256 | 4 | welcome, think, recommend |
| bottle | 96×160 (detail 144×240) | actual inventory, estimate 25 | generic public, brand private |
| cans | 80×128 | by actual inventory | same baseline |
| fresh ingredients | 64×64 | ~16 | distinguish real fruit/juice |
| cocktails | 128×128 | ~50 target | actual recipes decide |
| tools | 96×128 | 8 | different recognizable shapes |
| avatars | 48×48 | 12 | own animal/robot icons |
| utility icons | 24/32 | up to 24 | accessible text |
| animation frames | same dimensions | ~12 | short shaker/reveal, no loop |

Estimate ~150 assets incl props; quantities not mandatory or completed. In M1b, produce first 8–10 golden samples only and obtain owner approval before any final batch. Filename lowercase stable slug and version, e.g. generic-gin-bottle-v01.webp; transparent edges and consistent padding; avoid stretching. Store public assets under public/assets/{scenes,characters,bottles,cocktails,props,avatars,audio}; private branded bottle photos/assets only in owner's isolated storage (publicly viewable transformed image if approved, source photos not public). Keep source provenance, original working file privately if contains personal data. Optimize PNG/lossless WebP; aim 5–30KB object sprite (exceptions justified), verify decoded dimensions/transparency, compressed size and phone visibility. Scene first-screen target 800KB. Use real reference photo only where rights allow; no unauthorized repost or asset pack redistribution. Each asset license log: asset id/path, type, resolution, source URL/creator, license, proof/attribution, public/private scope, generated provenance and reviewed status.

## M1a placeholder source register
These four original CSS pictograms are reusable public project code under the repository MIT license (Homebar DIY contributors); they are not final sprite artwork and convey no brand, recipe, ingredient identity, quantity or current stock. Source grid: 16×16, responsive CSS rendering with transparent unused cells, source provenance: original code in this branch, no imported images.

| ID / reusable kind | Source | Scope |
|---|---|---|
| template-bottle / bottle | `src/app/AssetTemplate.tsx`, `src/app/AssetTemplate.module.css` | generic unbranded bottle |
| template-cocktail / cocktail | same component, `cocktail` selector | generic glass |
| template-shaker / shaker | same component, `shaker` selector | generic mixing tool |
| template-ingredient / ingredient | same component, `ingredient` selector | generic ingredient symbol |

The replacement API accepts reviewed local raster files under the app assets directory only; generic fallback is retained. No actual source photos or branded/real inventory assets registered in M1a. Owner functional review and visual verification remain pending; later actual raster asset approval requires the full provenance/rights checklist.

## Hotspot manifest
Per scene breakpoint record normalized bounding box x/y/w/h [0,1], label zh/en, destination route, keyboard order, accessible name, touch target min44 CSS px, state; test with object-fit letterbox and responsive scaling. Do not rely on arbitrary screen percentages disconnected from art.

## Approval checklist
[ ] Original composition; [ ] brand/shape recognizable; [ ] controlled grid and matching light; [ ] transparent edges; [ ] mobile scale; [ ] exact asset rights verified; [ ] correct image and alt; [ ] generated from approved real photos or marked generic. File naming follows stable IDs, never expose private metadata.
