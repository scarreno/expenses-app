# Personal and Shared Workspaces — Architecture Proposal

Status: architecture proposal; modular workspace direction agreed 2026-12-29, implementation details pending review. Target: v3.0.0. Epic #112; design #113.
Reviewed staging on 2026-12-02. This is a design, not an implementation or security audit.

## Product
One Clerk account can belong to many spaces. Each user has one private Personal space and can create named shared spaces (Casa, travel, business). A receipt belongs to exactly one workspace, not to a category or its uploader. Users choose the destination at upload; business types and item categories remain independent. No combined cross-space dashboard in MVP. UI is localized EN/ES.

## Workspace module availability

A workspace is a distinct financial context, not just a receipt filter. Personal and shared spaces use the same module implementations. Neither type hardcodes the allowed financial modules. Household consumption remains a specialized receipt-based experience; personal finance may emphasize transactions, obligations and accounts.

- Separate membership, authorization capabilities and module availability. Module availability never grants access or replaces server-side membership checks.
- Define a registry of implemented module keys and defaults. Persist workspace-specific configuration only for supported modules; owner manages availability. Existing and newly created spaces default to existing receipt functionality, preserving access after migration. Future modules are not required for v3.0.0.
- The switcher changes explicit route context, dashboard and navigation. Disabled modules are hidden from normal navigation and direct feature routes/actions are handled consistently; preserve data and authorized historical/export access. Disabling is not deletion; background jobs and existing documents must not be orphaned. Define dependency and re-enable behavior before adding each module.
- No cross-workspace aggregation in v3.0.0. Future inter-workspace transfers need explicit authorized reconciliation without exposing private records to shared members. See [financial domain](financial-domain.md).
- #114 defines the minimal configuration representation; #119 owner management, #120 contextual navigation, #121 dashboard composition, #125 isolation and module lifecycle tests. Do not build unimplemented financial modules or generic plugin infrastructure in this release.

## Current code evidence
- prisma/schema.prisma: Receipt.userId is nullable; Category unique by userId/code; ReceiptItem.category is a string; User.id is Clerk ID; UserSettings is personal. ProcessingJob has userId and unique receiptId, idempotency by userId/key; Notification has recipient userId.
- app/(auth)/onboarding/page.tsx upserts User; app/lib/auth/onboarding-status.ts checks user existence. Preserve idempotent onboarding and safe redirects; no DB imports in proxy.ts.
- app/lib/categories/categories.ts and app/lib/dashboard/get-dashboard-metrics.ts scope queries by userId. app/api/receipts/[id]/route.ts checks userId; PATCH then updates by ID in a transaction. Audit every read/write, including server actions and nested item queries.
- app/lib/receipts/extraction-api.ts scopes extraction and lifecycle by userId. workers/receipt-processor.ts uses raw SQL, leases and userId for processing and notification; changing Prisma alone is insufficient.
- app/lib/storage/storage.ts and client-storage.ts use public blob URLs; upload-file route has no direct actor/ownership checks for upload grants or DELETE. upload-location.ts checks URL/path shape, not ownership. Actual external exploitability and deployed proxy behavior have not been tested. Private file access is a release blocker.
- app/lib/notifications/notification-api.ts builds review links regardless of confirmed status; coordinate #104.

## Model and invariants
Use application-owned Prisma workspaces, not Clerk Organizations. This avoids duplicating personal-space and business authorization in an external identity model. Clerk remains responsible for identity and verified email. No vendor pricing or feature entitlement assumptions.
- Workspace: id, name, type PERSONAL/SHARED, nullable unique personalOwnerId (required only for PERSONAL), timestamps. Enforce type/owner consistency in DB constraints and service. Personal spaces cannot be shared or deleted independently.
- WorkspaceMember: workspaceId, userId, role OWNER/MEMBER/VIEWER, timestamps; unique pair and user lookup index. Create owner membership atomically with workspace. At least one owner; serialize ownership mutations.
- WorkspaceInvitation: workspaceId, inviterUserId, normalized email, role, tokenHash unique, expiresAt, status, acceptedAt, acceptedByUserId; index pending email/workspace. Never store plaintext token. Prevent duplicate active invites transactionally.
- Receipt: required workspaceId after backfill, retain existing userId as uploader attribution (rename later if useful). Index workspace/status/date. Uploader is not authorization.
- Category: workspaceId, unique workspaceId/code; preserve codes and display names. Seed defaults per space; retain historical inactive categories. Item category validation is workspace scoped.
- ProcessingJob: receipt is authoritative workspace; keep userId as requester, add workspaceId if needed for scoped idempotency with consistency constraint or transactional invariant. Unique workspace/actor/idempotencyKey; no duplicate job per receipt.
- Notification: remains recipient-scoped; recheck current receipt membership before returning sensitive content/link. UserSettings remains personal; shared currency semantics must be defined before supporting multiple currencies (MVP CLP).

## Authorization and routing
Prefer explicit workspace ID in authenticated routes and API requests, e.g. /workspaces/:workspaceId/dashboard; legacy links resolve safely to authorized context. A remembered selection is a preference, never authorization; separate tabs must not redirect writes into another space. Central server-only requireWorkspaceAccess(actor, workspaceId, capability). Derive actor from Clerk; never trust client actor/role. Scope resource lookup and mutation to authorized workspace, including child items, categories, aggregate queries, file access and jobs. Check membership within mutation transaction and serialize against revocation where needed. Return consistent 401/403/404 without leaking existence. Do not cache private results across users or spaces.
OWNER manages workspace/members/categories and receipts; MEMBER reads/uploads/edits/deletes shared receipts; VIEWER reads only. Personal space owner only. Proposed permissions require review, especially member deletion and category administration. Defer destructive workspace deletion until lifecycle policy approved. Prevent last-owner removal; define transfer before account deletion.

## Invitations
Owner creates invitation to normalized email with short-lived cryptographically random token; store hash only. Deliver via selected transactional email provider (not selected yet); support existing and new Clerk accounts. Accept only authenticated user with matching verified email, after onboarding. Validate expiry, revocation, role and workspace in transaction; create membership and consume token atomically, idempotent for same recipient. Rate limit invite/resend/accept, revoke previous token on resend; never log token, avoid referrer leakage and unsafe redirects. Personal workspace cannot receive invitations.

## Files and extraction
Require private object storage or authenticated delivery that does not expose public origin URLs; verify provider support in both environments. Issue short-lived upload grants bound to actor/workspace/object, content limits and one-time consumption. Persist server-controlled upload record, validate ownership on extraction and cleanup; authenticate provider callbacks separately from user requests. Use safe local path containment. Migrate legacy public blobs, verify private copies and invalidate/delete old public objects only after verification and explicit migration approval. Worker reads trusted private storage with environment credentials, not arbitrary client URLs. Preserve lease/heartbeat/retry/idempotent outcome semantics. Bind upload destination at creation; polling and confirm/discard use receipt workspace. Revoked actor cannot access results; already accepted jobs may finish for workspace, suppress inaccessible notification links. Keep PENDING/PROCESSED confirmed status filters; other states excluded from analytics. Coordinate #104.

## Migration and rollout
1. Expand schema with nullable workspace references and compatible worker/app versions. Back up and rehearse restore in QA; pause/drain incompatible writers and workers at cutover.
2. Idempotently create personal space + owner membership for every existing user; backfill all receipts and categories by existing userId, including non-confirmed states. Investigate null-owner receipts; quarantine without exposing or guessing ownership. Preserve IDs, files, item codes, job states and totals.
3. Compare per-user counts, confirmed totals, category codes, job/notification counts; verify no unassigned or cross-linked records. New onboarding creates user + personal space + membership atomically; avoid lazy user provisioning.
4. Switch all reads/writes to workspace scope; enforce non-null constraints only after reconciliation. No shared access until authorization and private storage gates pass. Deploy compatible web/worker together; QA first, production via protected PR. Rollback before shared writes only if safe; after shared writes prefer forward repair, never flatten shared data into one user.
5. Enable shared creation/invites only after isolation tests. Do not alter production configuration or run migration without explicit approval.

## Transfers and lifecycle
Move confirmed receipts only, with write permission in both spaces and explicit confirmation; no active jobs. Reconcile destination category codes explicitly, preserve uploader and items, update access atomically and record audit event. No copy or duplicate totals. Account deletion must not delete other members' shared receipts; define uploader attribution/anonymization and owner transfer with #80. Export only authorized data, with shared scope explicit (#81). Coordinate privacy/terms/security/compliance #78–83 before public launch.

## Verification and dependencies
#114 model -> #115 migration -> #116 authorization; #117 storage and #118 extraction must be complete before shared access. #119 management, #120 switcher, #121 dashboard/history/categories, #122 invitations, #123 roles, #124 transfers; #125 final release gate. Storage hardening may be prioritized independently of workspace rollout.
Automated tests: migration parity, two users plus unrelated third, viewer write denial, revocation race, invitation expiry/replay/wrong email, cross-space IDs and file access, worker leases/retries, confirmed totals, notification links and transfers. Run pnpm lint/build/test and typecheck as supported by package scripts. User performs authenticated manual QA; no auth bypass. No tests run for this documentation-only proposal.

## Open decisions
Approve role matrix (especially delete), owner transfer/deletion policy, invitation delivery provider, private storage migration mechanism, explicit route naming, rollout timing and CLP-only MVP. Inspect actual QA/PROD storage settings and existing data before migration. No production access or authenticated UI validation performed during design.
