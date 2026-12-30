# API Specification v1.0
Logical contract only; map to Supabase Data API projections, RPC and Edge functions; no Express server. All write operations require valid verified Auth JWT; backend actor from auth.uid(), not client IDs. Admin checks active allowlist. Locale from client for projections only. Pagination with stable sorting; validate UUIDs, bounded inputs, version and state. No unrestricted raw writes. Standard response semantics: success result with data, revision/current state and request correlation; failure stable code, safe message and retry information; never return secrets or raw internal SQL. Idempotency for create/activation/retry; repeat identical request returns original result (subject to visibility); mismatched payload conflict.

## Operations
| Type / name | Inputs | Output / authorization |
|---|---|---|
| AUTH sign_in_anonymously | none | SDK session, public with abuse guard |
| AUTH sign_in_github | PKCE redirect target | SDK verified session, NOT role grant |
| RPC initialize_profile | preferred locale | own initial identity, idempotent |
| RPC update_profile | nickname/avatar/locale | own profile |
| RPC get_my_permissions | session_id | owner auth, grant/checkin/remaining; own only |
| GET public_menu | filters, cursor, locale | published master+variants, safe availability; public |
| GET public_inventory | category, state, cursor | safe item fields; public |
| GET public_recipe_detail | cocktail_id | published versions, required/optional and safe alternatives, hints; public |
| GET public_ingredients | category, cursor | active approved types and availability; public |
| GET public_tags | group | public tags |
| GET public_bar_status | none | generic status only (no private details) |
| GET public_brand | none | approved public settings/slogans/assets only |
| LOCAL recommend_drinks | preferences, public catalog | scored results with reasons, use eligibility and availability |
| LOCAL match_diy_recipe | ingredient_ids, catalog | exact/multiple/near/unknown |
| RPC submit_recipe_idea | ingredient IDs, optional name/comment/matched revision, request_id | own pending ID; anonymous authenticated, rate limited |
| GET my_submissions | status/cursor | own status and content |
| EDGE redeem_invite | token OR event lookup + PIN, request_id | own member grant; verified auth, HMAC & rate limit |
| GET my_sessions | status/cursor | own invited sessions, no other members |
| EDGE redeem_checkin | session_id, short-lived credential | current member only, if enabled |
| RPC admin_create_session | name, starts_at, cap, checkin, request_id | admin session, Scheduled on publication |
| RPC admin_update_session | id, revision, safe settings | admin; state guards |
| EDGE admin_create_invite | id, expiry, usage cap, purpose | admin; raw token/PIN revealed once, no persisted plaintext |
| RPC admin_open_session | id, revision | admin; unique Open |
| RPC admin_close_session | id, revision | admin; close + cancel remaining reserved atomically |
| RPC admin_archive_session | id, revision | admin; queue resolved |
| RPC admin_update_member | member_id, cap override, check-in flag, revision | admin; audited |
| RPC admin_revoke_member | member ID, reason | admin; deny new writes |
| RPC admin_revoke_invite | id, reason | admin; revoke redemption and affected grants; note existing active orders |
| RPC create_order | session_id, recipe_version_id, explicit substitute plan, note, request_id | member derived from auth; status based on session; order incl snapshot + cap remaining |
| RPC edit_preorder | order_id, recipe_version_id, plan, note, revision, request_id | own Reserved Scheduled; update snapshot |
| RPC activate_preorder | order_id, revision, request_id | own Reserved Open, craftable + auth + optional checkin; same ID |
| RPC cancel_order | order_id, reason, revision, request_id | owner or admin according to state; releases quota |
| GET my_orders | session_id/status/cursor | own active or retained history (post-revocation history read only) |
| GET admin_order_queue | session_id/status/cursor | admin only |
| RPC admin_accept_order | order_id, revision, request_id | admin, valid transition, craftability |
| RPC admin_complete_order | order_id, revision, request_id | admin, Accepted |
| RPC admin_create_manual_guest | session_id, display_name, request_id | admin, temp member without auth (session-local) |
| RPC admin_create_order | member_id, recipe_version_id, substitute plan, note, request_id | admin; target member in Open, cap/availability; manual source and real creator |
| REALTIME order_changes | authorized subscription | ID + invalidation; refetch role-safe projection, dedupe |
| REALTIME inventory/session changes | restricted notifications | refetch safe public/own projection |
| RPC admin_save_inventory | item_id, allowed fields, stock, revision | admin only |
| RPC admin_save_ingredient | fields, revision | admin |
| RPC admin_save_recipe_draft | drink & variant fields, ingredients, tags, revision | admin draft |
| RPC admin_publish_recipe | version_id, revision | admin; validation+atomic publish |
| RPC admin_archive_recipe | cocktail_id/variant, revision | admin; preserve referenced orders |
| RPC admin_save_substitution | scoped rule, revision | admin |
| RPC admin_review_submission | id, action, draft data, revision | admin; no auto-publication |
| GET admin_preparation_summary | session_id | admin; grouped snapshots |
| RPC admin_update_preparation | session_id, ingredient_id, amount/unit, prepared | admin |
| RPC admin_update_settings | allowed public settings and separate private flags | admin |
| RPC admin_save_slogan | locale text, active, weight | admin; feature optional content |
| STORAGE admin_upload_asset | permitted image+metadata | admin validates file type,size,pixel dims, rights & classification |
| GET admin_export | scope/time range | admin private export streaming or explicit download |
| RPC admin_cleanup_history | preview/cutoff, confirmation | admin/authorized scheduled job; safe terminal retention, audit |
 
## Order contract
Create input: session_id UUID, recipe_version_id UUID, substitutions array (recipe_ingredient_id and approved rule_id, no client amount authority), note optional 200 chars, request_id UUID. Server reads actual recipe/snapshot, membership, current session state, quota and inventory. Must not accept user_id, status, quota, created_by, snapshot or initial quantity. Return id, source/status, recipe snapshot safe fields, revision/created_at, remaining quota. On error no mutation; retry same key after timeout. Auth guest may not call manual admin endpoint. Manual endpoint can select member; no unexpected initial-state/stock overrides until confirmed. Activate does not recreate order or silently substitute.
 
## Errors
| Code | UI |
|---|---|
| AUTH_REQUIRED / ADMIN_REQUIRED | recover session / denied admin |
| INVITE_INVALID / MEMBERSHIP_REVOKED | invalid or expired grant, contact host (generic externally) |
| SESSION_NOT_OPEN / SESSION_CLOSED / SESSION_CONFLICT | appropriate current state/no new order |
| CHECKIN_REQUIRED | optional check-in flow |
| ORDER_LIMIT_REACHED | show remaining, contact host |
| RECIPE_UNAVAILABLE / SUBSTITUTION_INVALID / RECIPE_NOT_PUBLISHED | missing/changed recipe, refresh/choose approved alternative; preorder exception only |
| INVALID_TRANSITION / VERSION_CONFLICT | refresh latest state |
| INVALID_INPUT / IDEMPOTENCY_CONFLICT | correct form, do not duplicate |
| RATE_LIMITED | wait/retry-after if safe |
| NETWORK_UNAVAILABLE / SERVICE_UNAVAILABLE | not confirmed, retry same key/refetch |

Use 401 for auth, 403 permission, 409 conflict, 422 invalid business operation, 429 limit and 503 service where transport permits; Supabase RPC structured error mapping verify at M2. Localize by code. No raw database exception shown or private event enumeration.
