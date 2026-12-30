# Recipe data standard v1.0
Curate from owner's actual inventory first; about 50 drink goal including mocktails and classic easy pair. Do not claim a finished library; no real source recipes shipped in this pack. Use reviewed public licensed seed separately from owner's inventory. Use stable slug and UUID mapping; localized content and source metadata.

| Level | Required info |
|---|---|
| Drink | stable slug, zh/en names, original descriptions, category, artwork key, publish state |
| Variant | classic/easy, revision, step arrays zh/en, glass, method, difficulty, source(s)/license, review state, estimated ABV nullable, dilution, flavor tags |
| Ingredient row | canonical slug/ID, numeric amount (>0) or explicit nonquantifiable amount type, unit, required/optional, use category, sort order |
| Ingredient | category, names, base unit, ABV label/unknown, allergens known/unknown, asset |
| Tag | stable slug, group, zh/en labels, intensity 1–5 |
| Replacement | scoped ingredient row, target canonical ingredient, amount mapping, quality/flavor description zh/en, review, allergens/ABV after |
| Audit | source URL/version/date, attribution & permission scope, reviewed_by/date, decision |

Categories: base spirits, liqueurs, fortified wines, bitters, mixers, juice, syrups, fresh, dairy/other, non-alcoholic spirits, garnish. Units ml, g, piece, leaf, dash, drop, pinch, top_up; convert only known compatible units (L→ml etc); no assumption of dash/pinch conversion; show approximate/unresolved. Numeric advice not automatic. Quality: preserve drink identity, easy variant simplifies equipment or steps not arbitrary changes; explicitly mark proper cocktail variants rather than mislabeling. Allergen, zero-alcohol and safety review required. Unknown ABV never 0.0 by default. Names and descriptive text authored in both languages; avoid copying marketing text.
 
Content pipeline: inventory photos/list → verify exact label/spec and stock → map canonical type → select plausible core recipes from Bar Assistant data or trustworthy sources (license individually) → normalize and test schema → classic/easy review → prepare generic artworks vs private brand → user approve actual inventory → import to isolated instance. User collects links from Xiaohongshu and other sites, manual structured entry with attribution; no scraping/bulk photo copying. Suggestions only approved into draft, no automatic recipe.
