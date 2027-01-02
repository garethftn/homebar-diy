# Core workflow preview

This opt-in interaction preview uses a small fictional catalog and ephemeral
in-memory stock and orders. No runtime backend configuration, real account,
private stock, published catalog or order is inferred from this demonstration.
Reload resets demonstration changes. The independent, explicitly released
administrator entry continues to use the existing server-verified inventory RPCs.

## Try the flow

1. Open Shelf; filter or search, then explicitly enable demo edits and change a stock grade.
2. Open Menu; filter by base, stock, search, or alcohol-free sample. Taste recommendation is a toggle. Order from a recipe card, not the history page.
3. In DIY, select sample ingredients (even absent ones), reveal the highest ranked match card, review or modify ingredients, place a sample order for the named recipe, and revisit session history; draft suggestions are not submitted.
4. Open Orders; publish as simulated host, switch to guest and join. Reserve from Menu or DIY. The record is received before opening; upon opening, craftable reservations auto-accept. Shortages await host preparation, with no guest activation. Accept pending live orders, complete or cancel as host. Close cancels unresolved preorders; resolve the queue before archiving. The guest page shows own records.
5. Simulated host sees outstanding preorder ingredient demand grouped by immutable recipe and ingredient, plus completed cup count and current stock grades; no stock quantity or guaranteed coverage is implied.
6. Changes in Shelf affect Menu and Orders within the same page session. No automatic inventory deduction.

## Acceptance boundaries

The shared shelf is a reusable visual component, not a bypass of authorization. In the explicit administrator release only, a same-origin navigation marker adds the owner entry to the shelf. The default artifact has no backend configuration or callback reference; the authenticated callback still requires server eligibility.
The real administrator plus dialog and stock controls remain gated by verified
identity and server eligibility. Guests do not use administrator RPCs.
The demonstration covers selected presentation and state transition cases of
AC-12/15/17/19–28, AC-45–48/52–61 and part of AC-67–69. It is not evidence of live multiuser
authorization, true invitations, concurrency, retries, public catalog, real
submissions, or stock synchronization. Live publication and order creation remain
closed until reviewed and separately approved hosted migrations and tests.

No new runtime dependencies; mobile portrait layout and generic assets retained.
