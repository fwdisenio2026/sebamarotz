# Security Specification — Blog Académico Lic. Sebastián Marotz

## 1. Data Invariants
1. **Admin-Only Content Mutations**: Only verified administrators (`isAdmin()`, requiring `request.auth.token.email_verified == true` and either bootstrapped admin email `fwdisenio@gmail.com` or existence in `/admins/{uid}`) may create, update, or delete articles, interest resources, or site settings.
2. **Draft Confidentiality**: Articles with `status == 'draft'` or `status == 'archived'` are never readable (`get` or `list`) by anonymous visitors or unprivileged users.
3. **Zero Cost-Attack List Queries**: `allow list` rules strictly evaluate `resource.data` and `request.auth.token` without performing `get()` or `exists()` document lookups.
4. **Immutable Authorship & Timestamps**: `authorId` and `createdAt` cannot be modified after document creation; `createdAt` and `updatedAt` must equal `request.time`.
5. **Strict Volumetric & Schema Bounds**: Every string field enforces `.size()`, arrays (`tags`, `consultationTopics`) are bounded (`<= 8` / `<= 10`), and document IDs match `^[a-zA-Z0-9_-]+$`.
6. **No Shadow Fields**: `keys().hasAll(...) && keys().hasOnly(...)` on `create` and `affectedKeys().hasOnly(...)` on `update` block arbitrary ghost properties.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return `PERMISSION_DENIED`)
1. **Unauthenticated Article Creation**: Anonymous client attempts `create` on `/articles/art-1`.
2. **Non-Admin Verified User Article Creation**: Authenticated user (`other@gmail.com`) attempts `create` on `/articles/art-2`.
3. **Email Spoofing (`email_verified: false`)**: Attacker with `email == "fwdisenio@gmail.com"` and `email_verified == false` attempts `create` on `/articles/art-3`.
4. **Shadow / Ghost Field Injection on Create**: Admin attempts `create` on `/articles/art-4` adding `"isSuperFeatured": true`.
5. **Author Spoofing on Create**: Admin attempts `create` on `/articles/art-5` with `authorId: "someone-else-uid"`.
6. **Client Timestamp Forgery**: Admin attempts `create` on `/articles/art-6` with backdated `createdAt: Timestamp(2020-01-01)`.
7. **ID Poisoning**: Admin attempts `create` on `/articles/bad$id/or_huge_string...` violating `isValidId()`.
8. **Oversized Content / Array Exhaustion**: Admin attempts `create` on `/articles/art-7` with 12 tags (`> 8`) or 100KB content (`> 50000`).
9. **Immutable Field Mutation on Update**: Admin attempts `update` on `/articles/art-1` modifying `authorId` or `createdAt`.
10. **Public Draft Enumeration**: Anonymous visitor runs `list` query on `/articles` without `where('status', '==', 'published')`, attempting to read drafts.
11. **Self-Assigned Admin Escalation**: Regular user attempts `create` on `/admins/{theirUid}` with `{ role: 'admin' }`.
12. **URL Injection in Resources**: Admin attempts `create` on `/resources/res-1` with `url: "javascript:alert(1)"` failing `^https?://.+`.

## 3. Student Materials (`/student_materials/{materialId}`) Invariants
1. **Admin-Only Material Mutations**: Only verified admins (`isAdmin()`) may create, edit, toggle draft/published status, or delete course materials.
2. **Draft Protection**: Materials with `status == 'draft'` are unreadable (`get` or `list`) by anonymous visitors or non-admin users.
3. **Safe Resource URLs**: `resourceUrl` (when non-empty) must match `^https?://.+` and stay `<= 500` chars; `javascript:` URIs and shadow fields are rejected.
4. **Immutable Ownership & Server Timestamps**: `authorId` and `createdAt` remain immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
5. **No Cost-Attack List Queries**: `allow list` validates `existing().status == 'published' || isBootstrappedAdmin() || (isVerified() && existing().authorId == request.auth.uid)` with zero `get()`/`exists()` calls.

