# Business Rules v1.1
Latest explicit decisions in [register](../planning/DECISIONS.md). Rule IDs stable in this pack.

## BR-01 Identity and access
Create auth lazily for public actions needing identity; first entrance should restore or generate nickname/avatar/ID without form. Preserve session via browser; do not fingerprint. Random display names may collide; internal UUID authoritative. Anonymous claim cannot confer admin. Guest profile only self, public name not a directory. Language defaults to saved/system supported choice. Owner whitelist by verified stable provider identity and auth UID. Ordinary authenticated visitor can submit ideas without invite; only members with active authorization may place their own orders. Order history available to owner of order after session ends while retained.

## BR-02 Inventory
Real items map to canonical ingredient types. Full > low > out, unknown/missing inventory treated unavailable. Aggregate by compatible type max of status; stricter types (London Dry vs flavored gin) may require specific canonical ingredient. Do not consume stock automatically in any user action. Admin changes recalculate all affected menu results, DIY availability, prep alerts. No precise ml in everyday stock.

## BR-03 Recipe lifecycle
Cocktail master with classic/easy variants; each variant independently versioned and evaluated. One active published revision per variant. No forced artificial recipe differences; same quantities may have easier method. Required ingredients must be present in recipe; optional garnishes excluded from availability. Draft, publish, archive with audited source. Historical snapshots never overwritten. Actual inventory drives initial seed selection; nonalcoholic verified recipes included. Provenance for every source; no unreviewed description/photo copying.

## BR-04 Availability
Evaluate required items by original or approved replacement. If all original required items full -> Available 100; original feasible but low -> Low 75; any explicit viable substitute needed -> Alternative 50, additional low flag if applicable; no viable combination -> Unavailable 0. If original low and substitute full, offer alternative but retain original feasible status by default. Substitution rule applies to exact recipe ingredient, amount mapping and compatible units, not unrestricted replacement chains. Distinguish variants; disclose flavor changes and check actual replacement stock, allergens and ABV.
Menu order Available, Low, Alternative, Unavailable, stable title/id tie. Default choose higher availability version, then easy/classic tie (suggest easy, owner may adjust). Optional ingredient missing never blocks. At order re-evaluate selected exact version and substitutions server-side.

## BR-05 Recommendation
See engineering/ALGORITHMS.md. Hard constraints first; only eligible drinks rank. 70 taste / 30 availability; unavailable always last irrespective score. Evaluate variant plans independently, one master drink result with best eligible variant plus alternatives. Explicit zero alcohol or excluded ingredient cannot be defeated by ranking or substitutions.

## BR-06 DIY
All known active ingredients selectable incl out/no inventory. Set selection no quantities, no game consumption. Return multiple matches if ingredient sets identical; required set plus allowable optional ingredients; replacement matches explicitly labeled. Near match Jaccard; threshold 0.5 suggested. Unknown -> Mystery Mix + closest overlapping references, neither safe/verified nor real drink. Order only linked published, craftable variant; submission separate from order.

## BR-07 Public suggestions
Anonymous authenticated user, input size/dedup/rate limit; allow complete or unknown mix. Submission stores source ID/selection/name/note, timestamps/review status. Only admin convert to draft, add quantity/instructions, check provenance and publish. Suggestion never writes stock or creates order. Guest sees own status; no public inbox.

## BR-08 Session and orders
See SESSION_RULES.md. All writes depend on server authority, valid membership and time/state. Default quota 5 incl all order sources; one record per glass. Cancellation releases; automatic acceptance of a preorder does not consume another slot; closed existing queue can finish. No manual quantity deduction. If no approved ingredient plan, live ordering/acceptance blocked; preorder may record missing. Orders retain snapshot and version/revision.

## BR-09 Manual verbal orders
Admin only, select existing member or create session-only temporary named member with no auth account. Count all noncancelled orders against that member. Adjust cap explicitly if needed (audited), no hidden bypass. One order per cup; same queue and history; manual origin and creator recorded. No guest-side visibility for temporary participant unless future explicit linking approved. Pending default until direct Accepted option confirmed; check inventory, no unconfirmed shortage override. Manual action no repetitive sound recommended.

## BR-10 Preparation
Aggregate valid preorders by snapshot ingredient+unit and variant, exclude canceled or unresolved recipe details; optional item separate. Quantities only subtract known comparable amount from session temporary input; gap max(0, need-available) else unknown. Don't call full stock guaranteed sufficient for multiple servings. Optional prep checkbox does not change stock.

## BR-11 Configuration/private deployment
Single independently deployed bar, configurable identity, theme, scene, locale, optional random slogans stable per visit. Never fallback to original owner's backend. No real data/secrets in repo.
