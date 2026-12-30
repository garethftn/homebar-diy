# Asset Guidelines v1.0
No final images supplied. Values below are suggested source canvas sizes, not required CSS dimensions.

| Asset | Base grid | Quantity planning | Notes |
|---|---|---:|---|
| mobile scene | 360×640 | 1 | portrait composited |
| desktop scene | 960×540 | 1 | recompose, not crop |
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

Estimate ~150 assets incl props; quantities not mandatory or completed. Produce first 8–10 golden samples only. Filename lowercase stable slug and version, e.g. generic-gin-bottle-v01.webp; transparent edges and consistent padding; avoid stretching. Store public assets under public/assets/{scenes,characters,bottles,cocktails,props,avatars,audio}; private branded bottle photos/assets only in owner's isolated storage (publicly viewable transformed image if approved, source photos not public). Keep source provenance, original working file privately if contains personal data. Optimize PNG/lossless WebP; aim 5–30KB object sprite (exceptions justified), verify decoded dimensions/transparency, compressed size and phone visibility. Scene first-screen target 800KB. Use real reference photo only where rights allow; no unauthorized repost or asset pack redistribution. Each asset license log: asset id/path, type, resolution, source URL/creator, license, proof/attribution, public/private scope, generated provenance and reviewed status.

## Hotspot manifest
Per scene breakpoint record normalized bounding box x/y/w/h [0,1], label zh/en, destination route, keyboard order, accessible name, touch target min44 CSS px, state; test with object-fit letterbox and responsive scaling. Do not rely on arbitrary screen percentages disconnected from art.

## Approval checklist
[ ] Original composition; [ ] brand/shape recognizable; [ ] controlled grid and matching light; [ ] transparent edges; [ ] mobile scale; [ ] exact asset rights verified; [ ] correct image and alt; [ ] generated from approved real photos or marked generic. File naming follows stable IDs, never expose private metadata.
