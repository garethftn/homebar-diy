# Data Model v1.0 — logical specification
No migration code. 21 entities from Phase 5, plus small logical refinements to represent manual guests using session_members rather than fake auth accounts, audit and idempotency. UUID PK unless specified; TIMESTAMPTZ UTC; created/updated server timestamps; string enums/constraints (implementation choice); nullable only as noted. Public API uses projections, not this raw dictionary. Amounts NUMERIC, avoid floating point for quantities.

```mermaid
erDiagram
  INGREDIENTS ||--o{ INVENTORY_ITEMS : maps
  COCKTAILS ||--o{ RECIPE_VERSIONS : has
  RECIPE_VERSIONS ||--o{ RECIPE_INGREDIENTS : includes
  INGREDIENTS ||--o{ RECIPE_INGREDIENTS : used
  RECIPE_INGREDIENTS ||--o{ SUBSTITUTIONS : allows
  INGREDIENTS ||--o{ SUBSTITUTIONS : replacement
  RECIPE_VERSIONS ||--o{ RECIPE_TAGS : scores
  TAGS ||--o{ RECIPE_TAGS : defines
  BAR_SESSIONS ||--o{ SESSION_INVITES : issues
  BAR_SESSIONS ||--o{ SESSION_MEMBERS : has
  PROFILES o|--o{ SESSION_MEMBERS : joins
  SESSION_INVITES o|--o{ SESSION_MEMBERS : grants
  SESSION_MEMBERS ||--o{ ORDERS : owns
  RECIPE_VERSIONS ||--o{ ORDERS : references
  ORDERS ||--o{ ORDER_EVENTS : logs
  PROFILES ||--o{ RECIPE_SUBMISSIONS : suggests
  BAR_SESSIONS ||--o{ PREP_INVENTORY : needs
  INGREDIENTS ||--o{ PREP_INVENTORY : tracks
```

## Table dictionary
Suffix _id references entity described unless otherwise stated. Include FK indexes for joins; unique constraints/partial indexes for correctness.
| Table | Fields (type / restrictions) |
|---|---|
| profiles | id uuid PK/FK auth.users.id; nickname text 2–24; avatar_key text approved; locale zh/en; created_at, last_seen_at |
| admin_users | user_id uuid PK/FK auth.users; github_user_id text unique, verified provider stable ID; role owner/admin (single owner MVP); is_active bool; created_at |
| ingredients | id; slug unique stable; name_zh/en; category enum; abv_percent numeric nullable 0..100; allergens text[] with review/unknown state; base_unit enum; asset_id nullable; is_active bool |
| inventory_items | id; ingredient_id FK; brand, name_zh/en; abv_percent nullable (actual label); stock_status full/low/out; asset_id nullable; private_note nullable; updated_at |
| cocktails | id; slug unique; name_zh/en; description_zh/en; category; asset_id nullable; status draft/published/archived; created_at, updated_at |
| recipe_versions | id; cocktail_id FK; variant classic/easy; revision positive integer; status draft/published/archived; method shake/stir/build/etc; glass_type; difficulty; steps_zh/en JSON structured ordered strings; estimated_abv nullable, dilution_ml nullable; source_url nullable and source_note; provenance/license; created/updated |
| recipe_ingredients | id; recipe_version_id FK; ingredient_id FK; quantity numeric positive or explicit nonexact top_up; unit; usage_type; is_optional bool; sort_order nonnegative |
| tags | id; slug unique; tag_group flavor/aroma/texture/strength/difficulty/style; name_zh/en |
| recipe_tags | composite PK recipe_version_id+tag_id FKs; intensity smallint 1–5 |
| substitutions | id; recipe_ingredient_id FK; replacement_ingredient_id FK; quantity_factor positive or explicit measured substitute amount & unit; quality_level equivalent/flavor_change; note_zh/en; is_active; unique active target per rule |
| bar_sessions | id; name; starts_at; status scheduled/open/closed/archived plus draft/cancelled if agreed; default_order_limit int >=0 or explicit unlimited flag; require_checkin default false; opened_at/closed_at nullable; created_by auth UID; revision |
| session_invites | id; session_id; purpose invite/checkin (separate credentials if optional check-in); token_hash unique; pin_digest keyed server-only nullable; expires_at; max_uses nullable positive; use_count nonnegative; revoked_at nullable; created_at |
| session_members | id; session_id FK; guest_id nullable FK profiles (required for normal member, NULL only manual); kind authenticated/temporary; display_name snapshot (required for temp); invite_id nullable (temp/admin source); order_limit_override nullable (inherit vs explicit unlimited flag); joined_at; checked_in_at nullable; revoked_at nullable; created_by nullable auth UID for manual; unique(session_id,guest_id) when non-null; manual participant may not obtain login permissions |
| orders | id; session_member_id FK; recipe_version_id FK; source preorder/live/manual; status reserved/pending/accepted/completed/cancelled; immutable recipe_snapshot JSON (until permitted reserved edit); nickname_snapshot; note; needs_preparation; created_by auth UID (real actor); idempotency_key UUID; payload_digest; revision; activated_at nullable; cancellation_reason nullable; completed_at/closed-at retention reference; created_at, updated_at |
| order_events | id; order_id FK; actor_id auth UID nullable for system; event_type create/edit/activate/transition; from/to_status (nullable for create/edit); reason; sanitized metadata; created_at |
| prep_inventory | composite PK session_id+ingredient_id; available_quantity nullable >=0; unit nullable paired quantity; is_prepared bool; note; measured_at/updated_at |
| recipe_submissions | id; guest_id FK profiles; suggested_name optional; ingredient_ids UUID[] validated distinct existing IDs or normalized child associations; comment; matched_recipe_id nullable FK; status pending/saved/rejected/converted; converted_recipe_id nullable FK recipe_versions (draft); reviewed_by nullable; created_at/reviewed_at; request_id/digest for dedup |
| bar_settings | singleton id smallint check=1; bar_name; welcome_zh/en; theme JSON validated; timezone IANA; default_locale; hotspot_labels true; scene_asset_id/bartender_asset_id nullable; retention_days default 180; sound setting default/configurable |
| slogans | id; text_zh/en; is_active; weight positive integer; optional empty library |
| assets | id; storage_path unique; category; width/height positive; license/source/provenance; is_public bool; review status; uploaded_at |
| rate_limit_buckets | composite PK scope,subject_hash,window_start; request_count >=0; expires_at; private, TTL |

### Supporting security/audit storage
Add private operational tables if needed: idempotency_requests (actor, operation, request UUID, digest, outcome reference, expiry; unique tuple) for mutation retries across transitions; admin_events (actor, event type, target, safe metadata/time) for quota adjustment, invites, publishing and cleanup. Not exposed to clients. Logical additions justified by manual orders and audit, not a fixed physical table count.

## Invariants and indexes
1. Unique (cocktail_id,variant,revision); partial unique current published (cocktail_id,variant); publish in transaction with prior archive.
2. No publish without valid nonempty required ingredients, bilingual steps, reviewed metadata; substitutions positive/compatible unit, no recursive cycles; treat unknown allergen/ABV as not verified. Stable IDs independent display names.
3. Partial unique Open on constant predicate; transitions server-side. Single session-member unique where auth profile exists. Invite ID session must match member (composite FK or validated FK/transaction). Guest/temp constraints prevent impersonation.
4. One order=one drink; exact allowed transitions in SESSION_RULES; source/status consistency; FK retained for history, no cascading delete of active orders; terminal cancel reason; actor taken from auth. Unique keys for idempotency scoped to actor+operation; same ID different semantic payload rejects. Revision optimistic conflict. Transaction lock session then member, check availability under consistent snapshot or appropriate stock locking. Admin edits cap and revoke consistent locking. Use immutable snapshots including quantities, units, selected substitutes, effective ABV/allergens where known, source variant/revision; edit reserved snapshots auditable; accept/activate recompute feasibility without silently changing selected recipe.
5. Index recipe ingredient and inventory ingredient, publication lookup, session status/time, members session/guest, orders member/status/time, events order/time, submissions guest/status, limit TTL. Test with query plans before optimizing.
6. 180-day default retention terminal orders after close; preserve active orders; approved export before deletion; anonymize or purge linked snapshots/events consistently, verify FK cleanup and backups. Avoid orphan permanent temporary identities. Do not remove profiles while retained references exist; note Auth cleanup policy.
7. Secret/invite digests, private notes, audit, member and queue data excluded from public projections. Realtime channel authorization matches reads. RLS and grants default deny. Explicit read predicates test direct PostgREST, RPC and Storage, not only UI.

See SECURITY and API_SPEC for access paths. Open items: exact PostgreSQL types/migrations, schema separation and safe defaults verified at M2; temporary guest is not an Auth user; pending manual defaults per decision register.
