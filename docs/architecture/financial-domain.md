# Financial domain — architecture proposal

Date: 2026-12-29. Direction agreed: private personal and household finance in one modular application. Detailed financial model is proposed, not approved schema or implemented functionality. See [workspaces](workspaces.md).

## Goals and boundaries

Preserve receipt capture, item categorization and household product/price analytics. Add monthly obligations (#127), actual movements and Gmail import (#128), household bill documents (#90), budgeting (#36–38), savings (#39), and later accounts/debt/assets. Marketing and public launch are deferred. Google Sheets remains the budgeting source of truth until a verified replacement; do not assume existing spreadsheets or historical data have been audited.

## Conceptual domains

| Domain | Responsibility |
| --- | --- |
| Workspace | Data boundary, membership, capabilities, enabled modules |
| Documents | Existing Receipt and ReceiptItem; separate household bill domain; evidence, extraction and review |
| Transactions | Actual income, purchase, payment, transfer, refund and adjustment events; manual or imported sources |
| Obligations | Recurring or one-off definitions and period-specific occurrences; due date, payment status and optional evidence |
| Budgets | Planned income/spending and category limits by financial period |
| Accounts and liabilities | Future account/card balances, installments, loans and settlement |
| Assets and savings | Future savings goals, investments and property-level reporting |
| Reporting | Separate consumption, cash flow, obligations, budget vs actual; preserve receipt-specific metrics |

These are logical boundaries, not a requirement for microservices, a generic ledger or immediate Prisma tables. Keep existing receipt items and their categories intact. Define transaction-level classification separately where needed; never fabricate receipt items for bills or bank imports.

## Financial invariants

- A confirmed purchase is counted once in consumption even if supported by a receipt, bank notification and manual entry. Establish explicit evidence links and reconciliation; do not silently merge ambiguous matches. Preserve source provenance and review status. Until a verified unified reporting migration, existing receipt totals remain authoritative for receipt analytics; do not add overlapping transaction totals.
- Obligations and budgets are plans, not actual expenses. Marking an occurrence paid records settlement status/date, not an additional purchase. A paid occurrence may have no document. Define payment linkage before including it in cash-flow reporting.
- Distinguish purchase amount from installment schedule and actual card settlement. Card payments and own-account transfers are not new consumption. Refunds/reimbursements are adjustments, linked to original transactions when known; do not treat every incoming transfer as income.
- Separate transaction date, billing/reference period, due date, payment date and financial reporting period. Support salary received at month end funding the following month without rewriting its actual date. Define explicit reporting allocation and avoid double inclusion.
- Preserve historical occurrences when recurring definitions change; generate idempotently by obligation and period (with explicit handling of one-off events). Optional end date stops future generation. Partial payments and automated installment generation are deferred for #127 MVP; avoid irreversible assumptions that prevent later support.
- CLP initial reporting; retain original amount/currency for imported foreign purchases and distinguish estimates from settled conversion. Define rounding and shared currency policy before aggregation.
- All financial records are workspace-scoped. Actor attribution is separate from ownership. Category and document references must belong to the authorized workspace. Future cross-space transfers require authorization on both sides or explicit independent confirmation; do not expose private account or transaction details to shared members. No combined dashboard in Workspaces MVP.

## Integration and delivery

1. Complete Workspaces (#112–125), including private storage #117 and authorization gates. Existing receipt and product analytics must remain operational.
2. Review minimal transaction/evidence reconciliation and reporting contracts before implementing #127 or #128. #127 can ship as manual obligations without a full transaction ledger; no automatic financial totals from payment status alone.
3. #128 adds reviewed bank notifications and manual missing entries. Gmail connection is user-owned, not shared credentials; explicitly select authorized destination workspace, default to private review, and share only confirmed necessary transaction fields. Least-privilege read-only consent, secure token storage, revocation, anonymized fixtures, source-message idempotency and visible coverage limitations. Do not expose raw unrelated email to workspace members.
4. #90, if revisited, adds first-class bill documents and may link to obligations/transactions. Verify current issue status and implementation first. No fake receipt items or duplicate totals.
5. Revisit #36–39 and dashboard #26–34 under workspace scope and explicit consumption/cash-flow semantics. Preserve #35/#40–42 product analytics. Later accounts, debt, assets and savings can extend the model after actual needs are validated.

## Open decisions before implementation

Transaction identity and evidence cardinality; receipt transfer/deletion when linked to a payment; category mapping; financial period allocation; treatment of unpaid bills and paid obligations without evidence in reporting; member payment/obligation permissions; partial payment model; cross-workspace contribution semantics; Gmail destination and consent lifecycle; account deletion/export and retention. Coordinate #78–83 and #117. Do not store personal financial records, email samples or secrets in repository documentation.

## Validation

Require examples and automated tests for one purchase with multiple sources, card purchase vs settlement, installment schedule, refunds, own-account transfers, period boundaries, recurring history, missing documents, workspace isolation and revoked membership. Preserve existing receipt totals and worker semantics. Follow AGENTS.md; authenticated UI QA is performed by the user. No production migration or configuration changes in this design.
