# Session & Order Rules v1.1
## Lifecycle
Draft (optional unpublished design) -> Scheduled (published, preorder opens immediately) -> Open (admin, manual, at most one concurrently) -> Closed -> Archived. Direct creation/open for spontaneous gathering supported via publish + open. Dates display only; never auto-open. Multiple independently scheduled events. Cancellation before open is a terminal admin action proposal (block writes, cancel reservations with reason); confirm UI before implementation. On Closed no new/activation, remaining reserved -> cancelled with SESSION_CLOSED_NOT_ACTIVATED reason atomically, maintain historic snapshot; pending/accepted can finish or cancel. Archive only after queue resolved; historical view and cleanup.

| State | Ordinary public | Authorized guest | Owner |
|---|---|---|---|
| Scheduled | Browse, quiz, DIY, submit | own session, create/edit/cancel Reserved incl missing ingredients | manage prep and event |
| Open | Browse, quiz, DIY, submit | activate Reserved individually, create Pending, cancel permitted orders, view own | quick order, manage queue, optional check-in |
| Closed/Archived | Browse, quiz, DIY, submit | own retained history, no new orders | finish existing queue if Closed, archive and export |

## Session credentials
High-entropy session invite token (at least 128 bits), QR same link, fallback 8-digit PIN proposed. Server validate/limit redemption; bind membership to auth identity. Redeeming same invitation by same identity returns existing member without extra uses. Membership for one session, no automatic next-event authorization. Rotate for future redemptions; explicitly revoke invitation/grants as required (AC-84 affected members cannot continue ordering). Invitation expiry governs redemption; member remains authorized for its event until closure/revocation. If check-in required, separate short-lived code or admin manual flag; not required for preorders. Default off. Shared links can be forwarded; owner may revoke, cap uses, optional check-in. Never expose token/hash in public APIs.

## Order state machine
| From → To | Actor | Preconditions and effects |
|---|---|---|
| none → reserved | authorized guest | Scheduled; published recipe; quota; missing allowed; snapshot; preparation flag |
| reserved → reserved | owner of order | Scheduled; edit recipe/version/confirmed substitute/note, revision check; recompute needs; no extra quota |
| reserved → pending | owner | Open, active member, optional check-in, selected snapshot recipe current ingredient plan craftable; no quota increment; if unavailable leave unchanged and show contact bartender |
| none → pending | authorized guest | Open, quota, optional check-in, published and craftable; snapshot; live notification |
| none → pending | admin | Open, selected session member/temporary named participant; quota and craftable; source manual |
| pending → accepted | admin | Open or Closed existing queue; revalidate actual ability, revision; revoked member handled explicitly by admin (do not create new) |
| accepted → completed | admin | existing queue; revision; audit |
| reserved/pending → cancelled | owner where allowed, admin | before acceptance; reserved cancellation allowed during event if unactivated; canceled frees quota |
| accepted → cancelled | admin | reason required; frees quota |
| reserved → cancelled | close transaction | auto-cancel unactivated, reason, preserve order |
Terminal completed/cancelled not reopenable. Default allow own pending cancel before accept; precise confirmation optional. Already accepted orders admin only. New status 'accepted' on admin creation optional to confirm; do not silently implement.
 
## Quota
effective cap = per-member override if present else session default (5). Optional unlimited represented explicitly, not NULL ambiguity; proposed admin-configurable unlimited, verify UI. Count Reserved/Pending/Accepted/Completed; canceled excluded. Reduce cap below existing count: preserve orders; no new orders until below cap. Activation of an existing slot doesn't consume extra. Manual for linked member counts as that member; temporary member cap likewise. Admin adjustment auditable. No auto stock decrement. Concurrent requests serialized using the same session then member row lock convention; close/open/member revocation/quota changes obey compatible locking. Client request UUID dedup plus payload fingerprint, return same response on identical retry, conflict on changed payload. Activate is idempotent and preserves same order ID.

## Notifications and prep
Only new live or newly activated preorder enters active queue and triggers sound once. Reserved separated from production. Visible alerts when audio blocked or disconnected. Manual no repeated new alert (proposed). Reconnect/refetch canonical state. Prep uses active reserved plus activated preorders as historical planned demand; show outstanding needed separately from finished/cancelled. Amounts in snapshots, unresolved units separate. User-provided quantity reflects time measured, not guaranteed remaining after preparation.
