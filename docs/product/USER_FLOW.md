# User Flow v1.0
## F1 Entrance
Open QR/link → restore anonymous session/profile or create on entrance/action as needed (read-only fallback on auth failure) → welcome with nickname/avatar → scene or bottom nav. Edit profile via header; locale change preserves IDs. Missing auth service never grants write.

## F2 Browse/order
Menu → filter/search → detail (preferred available variant) → choose variant/substitute → context event selection if several → Scheduled: preorder incl unavailable; Open: order only craftable, invitation and optional check-in valid, cap remaining → note + confirm → server result / conflict / offline retry with same request ID → My Orders / Browse next. Public no invitation: explain need and go to Join. Closed no new order. Missing recipe: view missing and substitutions; no misleading success.

## F3 Invite and preorders
Owner publishes Scheduled → share link/QR/PIN privately → user joins, server validates, accepts into membership → browse and reserve/edit/cancel → owner sees preparation demand → owner opens event → invited guest selects individual reserved drink and activates (no check-in default) → fresh stock check; failure stays reserved → active queue → admin accepts/completes/cancels → status update, continue ordering within quota. Close expires reservations via cancel reason; retained history.

## F4 Taste & DIY
Taste → tags or four-ish short questions, optional back/skip; 0.0% choice removes incompatible alcoholic preferences → ranked eligible drinks incl unavailable bottom, reasons → detail.
Mix → choose arbitrary ingredients incl missing from catalog → shaker / virtual match → all exact matches or near/unknown → availability per variant → published craftable detail/order (or preorder if Scheduled); optional Push to Bartender → validate & submit idea → own notebook pending; no consumption. Unknown only suggestion, not orderable or vouched safe.

## F5 Owner
OAuth → whitelist check → dashboard → inventory toggle → recipe draft/edit/publish → maintain substitutes. Create future session with cap and check-in off default → invitation → prep summary/optional quantities → open → queue and sound toggle → accept/complete/cancel → close → resolve remaining active orders → archive/export. On oral request Quick Order → select member or create named temporary guest → select recipe/version/substitute and note → cap/availability checks and confirmation → same queue/history. Adjust cap before new order if full. No fake Auth account for physical guest. Extra defaults per decision register.

## F6 Moderation
Receive suggestion → pending, review source and ingredients/allergen/ABV → save, reject, or convert to draft (not direct publication) → review bilingual amounts/steps/source → publish → visitor status updated. Rate limit and use safe plain-text render.

## F7 Offline and unavailable
Cached scene/public catalog may render stale indicator. Disable all order/admin writes if no connectivity, no outbox. If request times out with unknown outcome use same request ID and refetch before another new action. Realtime reconnect refetch. Supabase idle pause: show service unavailable and public cache only, admin manually restore.
