# FINARCH Enterprise Security Specification

## 1. Core Data Invariants
1. **Master Gate & Verification**: Every read and write requires Firebase Auth authentication (`request.auth != null`), and all writes strictly mandate verified email tokens (`request.auth.token.email_verified == true`).
2. **PII Isolation**: User email addresses are never stored on `/users/{uid}`; they live exclusively in `/users/{uid}/private/info`, readable and writable only by the owner or verified bootstrapped/promoted Admin.
3. **No Self-Assigned Privilege**: New user profiles on `/users/{uid}` must have `role == 'employee'` and all privilege booleans (`canViewTopSecret`, `canApproveWorkflows`, `canManageSettings`, `canManageUsers`, `canPermanentlyDelete`) set to `false` unless signed in as the bootstrapped admin email (`mudohager@gmail.com`) with `email_verified == true`.
4. **No Pre-Approved Upload Bypass**: Uploaded documents created by non-admin users must enter as `status == 'draft'` or `status == 'pending_review'` and cannot be created as `'approved'`.
5. **Immutable Creator & Server Time**: Every document (`createdAt == request.time`), audit log (`timestamp == request.time`), notification (`createdAt == request.time`), and `uploaderUid` / `fileHash` / `archivalCode` / `storagePath` remain immutable after creation.
6. **Mandatory Rejection Rationale**: Rejecting a document (`status -> 'rejected'`) strictly requires a non-empty `rejectionReason` (`>= 3` characters) from an authorized reviewer.
7. **Uploader Resubmission Guard**: Uploaders editing their own `rejected` or `draft` document can transition status ONLY to `'pending_review'`, never directly to `'approved'`.
8. **Sequential Counter Integrity**: Existing `/counters/{counterId}` documents can only increment `lastSeq` by `+1` atomically inside a transaction (`incoming().lastSeq == existing().lastSeq + 1`).
9. **Visibility Boundary**: Pending and rejected documents are readable ONLY by the `uploaderUid`, Admins, `board_chair`, or the assigned category reviewer role (`legal_advisor` for `contracts`/`board_decisions`; `accountant` for `financial`/`invoices`). Top-secret documents require `canViewTopSecret`.
10. **Append-Only Audit Trail**: `/activityLogs/{logId}` rejects all client `update` and `delete` operations unconditionally.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. **Unauthenticated List Scrape**: Unauthenticated `list` on `/documents` -> Rejected by `isSignedIn()`.
2. **Unverified Admin Email Spoof**: Write with `email: 'mudohager@gmail.com'` when `email_verified == false` -> Rejected by `isVerifiedUser()`.
3. **Self-Assigned Admin Role on Signup**: Creating `/users/{uid}` with `role: 'admin'` and `canApproveWorkflows: true` -> Rejected by `isSafeInitialProfile()`.
4. **Role Escalation Update**: Employee calling `updateDoc(/users/{uid}, { role: 'admin' })` -> Rejected by `affectedKeys().hasOnly(...)` excluding RBAC fields.
5. **PII Cross-Read**: User A calling `getDoc(/users/{userB}/private/info)` -> Rejected by owner/admin PII gate.
6. **Direct-to-Approved Upload**: Employee creating `/documents/{id}` with `status: 'approved'` -> Rejected by creation status check.
7. **Self-Approval on Rejected Doc**: Uploader updating own `rejected` document with `{ status: 'approved' }` -> Rejected by Uploader Resubmission action branch.
8. **Empty-Reason Rejection**: Reviewer updating `pending_review` document to `{ status: 'rejected', rejectionReason: '' }` -> Rejected by `rejectionReason.size() >= 3`.
9. **Shadow Ghost Field Injection**: Creating `/documents/{id}` with extra undocumented field `{ isAdminOverride: true }` -> Rejected by `keys().hasOnly(...)`.
10. **Resource / ID Poisoning**: Creating document with 500-char ID or invalid characters (`../../etc`) -> Rejected by `isValidId()`.
11. **Backdated Audit Log**: Creating `/activityLogs/{id}` with client timestamp `'2020-01-01T00:00:00Z'` instead of `serverTimestamp()` -> Rejected by `timestamp == request.time`.
12. **Audit Tampering**: Even Admin attempting `updateDoc` or `deleteDoc` on `/activityLogs/{id}` -> Rejected by `allow update, delete: if false`.
