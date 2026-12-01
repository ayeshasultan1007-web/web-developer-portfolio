# Security Specification — Ayesha Sultan Portfolio

## 1. Data Invariants
1. **Default-Deny Baseline**: Every unmapped path under `/databases/{database}/documents` denies all reads and writes.
2. **Admin-Only Portfolio Mutations**: Only the verified administrator (`ayeshasultan1007@gmail.com` with `email_verified == true` or a verified UID document in `/admins/{uid}`) may create, update, or delete `/projects`, `/skills`, `/profile`, `/settings`, and `/admins`.
3. **Contact Message Privacy (PII Isolation)**: Visitors may `create` a contact message in `/messages/{messageId}` only if `isRead == false`, `createdAt == request.time`, and all string fields satisfy strict schema bounds. Public visitors may NEVER `get`, `list`, `update`, or `delete` any document in `/messages`.
4. **Draft Project Isolation**: Projects with `status == "Draft"` are readable only by the verified admin and blocked from public `get` and `list` queries.
5. **Immutable Creation Metadata & Server Timestamps**: `createdAt` is immutable on update across `/projects`, `/skills`, and `/messages`, and all `createdAt` / `updatedAt` fields must equal `request.time`.
6. **Path Variable Hardening & Strict Keys**: Every document ID matches `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and every write validates exact allowed keys (`keys().hasOnly(...)`) to block shadow fields.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Public Project Shadow Field Injection**: Unauthenticated or admin write to `/projects/proj-1` including `{ ..., isVerified: true }`. Expected: `PERMISSION_DENIED`.
2. **Unverified Admin Email Spoof**: User with `email: "ayeshasultan1007@gmail.com"` and `email_verified: false` attempting to update `/profile/main`. Expected: `PERMISSION_DENIED`.
3. **Public Contact Message Read**: Unauthenticated visitor calling `get` or `list` on `/messages`. Expected: `PERMISSION_DENIED`.
4. **Contact Message `isRead` Forgery**: Visitor submitting `/messages/msg-1` with `{ ..., isRead: true }`. Expected: `PERMISSION_DENIED`.
5. **Contact Message Timestamp Backdating**: Visitor submitting `/messages/msg-1` with a client-supplied past `createdAt`. Expected: `PERMISSION_DENIED`.
6. **Contact Message Content Poisoning**: Visitor submitting `/messages/msg-1` with a 20,000-character `message` string or invalid `email` format. Expected: `PERMISSION_DENIED`.
7. **Self-Assigned Admin Escalation**: Non-admin authenticated user creating `/admins/{uid}` with `{ role: "admin" }`. Expected: `PERMISSION_DENIED`.
8. **Draft Project Leakage**: Unauthenticated visitor attempting `get` on `/projects/draft-1` where `status == "Draft"`. Expected: `PERMISSION_DENIED`.
9. **Path Variable ID Poisoning**: Attempting to write `/skills/../../etc/passwd` or a 300-character document ID. Expected: `PERMISSION_DENIED`.
10. **Skill Array / Field Type Poisoning**: Admin or user writing `/skills/skill-1` with `displayOrder: "first"` (string instead of number) or `name` > 60 chars. Expected: `PERMISSION_DENIED`.
11. **Project `createdAt` Mutation on Update**: Attempting to alter `createdAt` during an update on `/projects/proj-1`. Expected: `PERMISSION_DENIED`.
12. **Message Body Tampering on Admin Mark-Read**: Attempting to change `message` or `email` when updating `/messages/msg-1` (`affectedKeys().hasOnly(['isRead'])` violation). Expected: `PERMISSION_DENIED`.
