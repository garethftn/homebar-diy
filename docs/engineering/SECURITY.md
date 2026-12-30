# Security v1.0
Scope: public read-only catalog + moderated write, private events/orders, administrator; every clone independent. Shared invite forwarding and multiple browsers accepted constraints, not proof of actual presence. Checkin optional default off. Verify OWASP ASVS/WCAG and current Supabase docs at implementation, not certification.

## RLS + grants matrix
R public/authorized read; Own verified Auth subject; RPC controlled write; Admin active whitelist; — denied. Guest authenticated role != admin. Raw tables private/least-privilege. Expose sanitized projections (safe views/functions with explicit grants; RLS on exposed base tables; use security_invoker when appropriate and verify underlying access/column grants). Never rely on RLS for hiding columns. Security-definer functions require fixed search_path, explicit qualified refs, revoke PUBLIC EXECUTE, authorize internally and restrict grants; test bypass. 
| Resource | anon API | authenticated public | invited | admin |
|---|---|---|---|---|
| public inventory/published menu, active ingredients/tags, public brand | R | R | R | R |
| raw inventory/private note, drafts | — | — | — | Admin RPC |
| profiles | — | Own R/RPC | Own R/RPC | restricted read |
| admin_users | — | — | — | only verified management/bootstrap via backend |
| own event details | — | — | R active/own retained scope | Admin RPC |
| public bar status (boolean) | R | R | R | R |
| invite digests/rate limits/admin events | — | — | — | server-only; management endpoints safe fields |
| session_members | — | — | Own R (no temp or others) | Admin RPC |
| orders/order_events | — | Own retained history if previous guest | Own R; RPC by state | Admin RPC |
| prep_inventory | — | — | — | Admin RPC |
| recipe_submissions | — | Own R/RPC | Own R/RPC | Admin RPC |
| assets approved public | R | R | R | admin upload through validated path |
| private photos/assets | — | — | — | owner only |
| Storage/realtime | safe approved data only | own or public | own or public | admin scoped |

Guest Auth lazy or auto bootstrap once per browser, handle races; login cookie/storage token handled by SDK, XSS mitigation, never store roles in localStorage. For multiple same-origin Pages repos ensure instance-specific storage keys; origin isolation cannot be guaranteed merely by path. GitHub OAuth stable provider ID + auth UID verified whitelist, bootstrap via private dashboard, not first signup; owner 2FA recommended; secrets in Supabase settings. OAuth PKCE and exact redirect allowlist; strip temporary tokens/code safely; no token logs/referrers. Never allow anonymous user to set admin metadata. Verify API key type; secret/service_role never shipped.

## Threats and controls
- Unauthorized orders: server check auth, member, session and state, cap, checkin, stock. Invalid requests fail closed. Shared invite random ≥128-bit; PIN 8-digit proposed, keyed HMAC with instance secret (not simple unsalted low-entropy hash), never send hash, rate-limit by identity + trustworthy server observed source + event. Token redemption max uses, expiry, revoke and replay handling. Rotation & member revoke tested separately; revoked orders cancelled by owner if pending as appropriate.
- Anonymous sign-in inflation: use provider rate limiter, CAPTCHA when necessary and free-compatible, public read no auth prerequisite; per-source/global bounds and cleanup. Limits proposed 5 PIN failures per 15 min, 5 submissions/hr, 10 order operations/min per visitor, maximum payload and server deadlines. Rate limiting atomic and privacy-respecting TTL; don't trust client forwarded headers. No raw IP retained unnecessarily.
- Quota race: transaction consistent lock order, unique idempotency per actor+operation; same payload return existing, mismatch rejected; session close and invite revoke atomic. Admin manual counts, explicit cap adjustment audit, no hidden bypass.
- XSS/content: all nickname/note/suggestion plain text, output encode, Zod + server bounds (nickname 2–24, note 200, comment 500), safe URLs; no dangerouslySetInnerHTML. CSP when possible; dependency review, lockfile, fixed action SHAs. Upload only admin, PNG/WebP max2MB proposed, verify actual decoded type/dimensions & metadata, sanitize EXIF, separate public approved assets/private source, no executable user content. Check storage policies.
- Privacy: public inventory deliberate; no real address/private event info/public directory, no default telemetry. Guest can see own retained history, no other guest. Default order retention 180d, export + cleanup; disclose identity/browser reset and free host limitations. Data export private, backups encrypted/local; owner chooses region and confirms privacy notice. No public raw DB dumps.
- PWA: no private data/auth/admin/orders persistent SW cache; network-only mutations no queue; logout clears scoped caches. Same request key on unknown network response; realtime only authorized payload/invalidation, refetch with auth.
- CI: PR checks use local isolated fixtures, untrusted forks no secrets; do not use pull_request_target to execute PR code; no automatic prod migration, no service role VITE_*. Rotate if leaked; report private vulnerability instructions in root SECURITY.
 
## Required negative tests
Direct API unauthenticated/ordinary authenticated can't order/alter/declare admin; cross member/session reads/writes rejected; expired and revoked credentials; optional checkin off/on; concurrent 1 cap only one create; repeated idempotency same record; differing payload conflict; close race; canceled slot frees; no missing activation; temp manual own actor and quota; public projection excludes notes; signed-out can't invoke privileged functions; Storage private inaccessible; realtime cross-member subscription denied; fresh instance cannot call owner service. Test anon JWT vs authenticated vs actual admin. See QA plan.
