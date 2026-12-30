# Guarda tu Boleta — Project Context

Last reviewed: 2026-12-29.

This document records architectural decisions and historical context, not agent instructions or installation steps. See [AGENTS.md](AGENTS.md) for agent rules and [README.md](README.md) for setup, features, and worker operation. Current code, configuration, and GitHub issues take precedence over historical notes. Never include secrets or personal receipt data here.

## Product direction

Guarda tu Boleta (repository expenses-app) originated as a household purchase receipt and consumption tracker, including product-level analysis; personal fuel receipts were an exception. The current goal is private personal and family financial management, not commercial competition or public launch. Preserve the specialized receipt and household consumption experience while adding obligations, daily transactions, budgets, accounts, debts and savings incrementally.

Use one modular application with personal and shared workspaces, an explicit workspace switcher and workspace-specific module availability. Keep identity, membership/capabilities and module availability separate. See [workspace architecture](docs/architecture/workspaces.md) and [financial domain](docs/architecture/financial-domain.md). Google Sheets remains the budgeting source until replacement is validated. Marketing work is deferred; security, privacy, backups, export and deletion remain important.

## Environment and release decisions

- Local development uses pnpm and port 3001 (ports 3000 and 5000 conflicted with other local services).
- QA: staging (default branch), Vercel, separate Neon development database and Clerk development instance.
- Production: main, Netlify, guardatuboleta.app, separate Neon production database and Clerk production instance.
- QA and PROD use blob storage for uploaded files; each worker must use its own environment's database and matching storage credentials.
- Feature/fix branches target staging and are normally squash merged. Promotions staging → main and synchronization main → staging use real merge commits to preserve shared ancestry. A previous squash promotion caused branch divergence.
- Both long-lived branches are protected; use pull requests. Verify QA, CI, production deployment and smoke tests before publishing a release.

## Authentication and runtime boundaries

Clerk replaced NextAuth to support managed email/password and OAuth without owning password storage or recovery. Google and email/password are supported; Microsoft OAuth is not confirmed. Legacy NextAuth dependencies remain in package.json; their presence does not establish active use.

The v2.0.1 hotfix established onboarding as the idempotent database-user provisioning boundary. Do not silently create database users in ordinary user lookup helpers. Clerk identity and database ownership are separate concerns; enforce authorization at the data/API boundary, not only in layouts.

The public landing page (#70) moved the authenticated entry point to /dashboard while retaining / as public. Signed-in auth visitors can pass through /onboarding before reaching a safe return destination or dashboard. Preserve OAuth callbacks, safe same-origin return URLs, and logout to /.

The initial v2.2.0 Netlify deploy failed because proxy.ts imported onboarding-status.ts, which imported Prisma and its PostgreSQL adapter (pg). Netlify attempted to bundle this chain into its Edge runtime. PR #110 removed the database dependency from the proxy and moved onboarding checks to server-side application boundaries. Keep proxy.ts and its transitive local imports free of database clients. Do not replace Clerk or the PostgreSQL driver merely to fix Edge bundling.

## Receipt extraction architecture

Issue #92 introduced durable asynchronous extraction because synchronous requests exceeded hosting timeouts (notably Netlify). The web app accepts extraction requests, creates a PostgreSQL job, and returns HTTP 202. A separate Node worker claims jobs; the browser polls and the user explicitly reviews/confirms results. No Redis or provider-specific background function is required.

ProcessingJob and Notification persist processing state and outcomes. The worker uses leases, heartbeats, bounded retries and idempotent outcome handling; see README for current defaults. Unconfirmed, failed, and discarded receipts must not inflate spending analytics. Legacy PENDING and PROCESSED receipts are treated as confirmed in the established model; verify current status filters before changing them.

The worker is not started by a hosted Next.js build or server. GitHub Actions runs QA and PROD daily at 11:00 and 11:30 UTC respectively. The default branch triggers schedules; the PROD workflow checks out main even when triggered from staging (#95). The PROD environment allows staging and main for this reason. This grants eligible staging workflows access to PROD environment secrets, so protect workflow changes and never expose secret values. Daily execution also means retry eligibility delays are not actual retry latency. More frequent or continuous execution is a future operational decision.

## Release history and current verification

- v2.0.1: Clerk onboarding redirect hotfix; production receipt data restored under the new user configuration.
- v2.1.0: asynchronous extraction (#92), production worker scheduling correction (#95); production was manually verified at the time.
- v2.2.0: rebranding (#85), public landing (#70), route groups, localization and auth routing changes (PR #108). package.json on staging reports 2.2.0.
- PR #110: Netlify Edge dependency hotfix, merged into main on 2026-12-01. Production deployment success and full authenticated smoke tests have not been independently confirmed in this review.
- Open review concern: main's proxy currently sets x-pathname as a response header while server onboarding reads incoming request headers. Verify actual forwarding and safe return-path preservation; use request-header forwarding if necessary. Do not assume the pure route-access tests cover this integration.
- Issue #104 concerns notification links to already processed receipts returning a review-page 404. Verify its current issue and implementation status before claiming it is resolved.
- README's historical version section still says v2.0.1; use package.json, GitHub releases and deployment status to distinguish code version from published/deployed version.

## Next priorities

Consult live GitHub issues before selecting work. The marketing roadmap includes navigation (#71), features (#72), screenshots (#73), FAQ (#74), contact (#75), footer (#76), SEO (#77), privacy (#78), terms (#79), account deletion (#80), data export (#81), security (#82), and compliance review (#83). These are roadmap references, not verified current issue states. Public launch and marketing are deferred. Prioritize security, privacy and data lifecycle for private use, then Workspaces and financial-domain design before #127 and #128. Preserve the existing receipt analytics roadmap; review legacy user-scoped issues against workspace ownership.

Future product work includes household utility bills, purchase listings, accounts, budget management, improved period-based dashboards, and product-level consumption/inflation analytics. These are proposals, not implemented features.

## Maintaining context

Update this document when architectural decisions, environment topology, or significant release constraints change. Keep operational commands in README, agent behavior in AGENTS, and task status/acceptance criteria in GitHub issues. Avoid duplicating implementation details that can be read directly from code.
