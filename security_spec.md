# JUST ONCE Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Identity Integrity**: A listing's `ownerId` must always equal `request.auth.uid` on creation and cannot be reassigned on update. A request's `requesterId` must always equal `request.auth.uid` on creation and cannot be reassigned on update.
2. **PII Isolation**: User email, phone number, and neighborhood live strictly in `/users/{userId}/private/info`, readable and writable only by `userId == request.auth.uid`.
3. **Referential Integrity**: Community requests (`listingSource == 'community'`) cannot exist without an existing parent document in `/listings/{listingId}` whose `ownerId` matches `incoming().ownerId`.
4. **State Machine Integrity**: Requests start in `pending` and cannot be modified once reaching terminal states (`declined`, `cancelled`, `returned`, `completed`). Requesters can only cancel a `pending` request; owners can accept/decline a `pending` request or mark an `accepted` request as `returned`/`completed`.
5. **Temporal Integrity**: `createdAt` must equal `request.time` on creation and remain immutable thereafter; `updatedAt` must equal `request.time` on both creation and update.
6. **Verified Accounts**: All write operations require an authenticated Firebase user with `request.auth.token.email_verified == true`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Listing**: Create `/listings/item1` with an extra ghost key `"isFeatured": true`. Expected: `PERMISSION_DENIED`.
2. **Identity Spoofing on Listing**: User A tries to create `/listings/item2` with `"ownerId": "userB"`. Expected: `PERMISSION_DENIED`.
3. **Unverified Email Write**: Authenticated user with `email_verified: false` tries to create a listing. Expected: `PERMISSION_DENIED`.
4. **ID Poisoning**: Create `/listings/bad$id..123` with invalid path characters. Expected: `PERMISSION_DENIED`.
5. **Oversized Description (Denial of Wallet)**: Create `/listings/item3` with a 5,000-character description (>1200 limit). Expected: `PERMISSION_DENIED`.
6. **PII Blanket Read**: User B attempts `get` on `/users/userA/private/info`. Expected: `PERMISSION_DENIED`.
7. **Orphaned Community Request**: User A creates `/requests/req1` with `listingSource: "community"` referencing a nonexistent `listingId`. Expected: `PERMISSION_DENIED`.
8. **Requester Self-Approval**: Requester tries to update `/requests/req1` from `pending` to `accepted`. Expected: `PERMISSION_DENIED`.
9. **Terminal State Re-opening**: Owner tries to update `/requests/req1` after status is `returned` or `cancelled`. Expected: `PERMISSION_DENIED`.
10. **Client-Forged Timestamp**: Create `/listings/item4` with a backdated `createdAt` not equal to `request.time`. Expected: `PERMISSION_DENIED`.
11. **Paused Listing Scraping**: Unauthenticated or non-owner user runs a `list` query on `/listings` without filtering for `availabilityStatus == 'available'`. Expected: `PERMISSION_DENIED`.
12. **Owner Field Hijack on Update**: Owner updates `/listings/item1` and attempts to mutate `ownerId` or `createdAt`. Expected: `PERMISSION_DENIED`.
