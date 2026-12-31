# Module: platform

**Code:** `src/features/platform/`

## Purpose

Provider staff screens for all companies: directory, details and invitations. Plan management belongs to [billing](billing.md).

## Main files

| File | Purpose |
|---|---|
| `pages/CompaniesPage.tsx` | Status cards, search, filter, sort, selection and CSV export |
| `pages/CompanyDetailsPage.tsx` | Company information, status decision and billing tabs |
| `components/CompanyDirectory.tsx` | Directory table. The reference for new list screens |
| `components/CompanySummary.tsx` | Status totals |
| `components/InviteCompanyDialog.tsx` | Sends an invitation |
| `companyDirectory.ts` | Column list and CSV export |

## Endpoints

- POST `tenants/invitations/` for invitations.
- The directory and decisions use the functions in [tenants](tenants.md).

Contract: [onboarding](../../../VMS-Backend/docs/contracts/onboarding.md).

## Permissions

`/platform` requires `isProvider`. The invite action is also gated on `isProvider`, not on `canManageBilling`. Billing content and `/platform/plans` require `canManageBilling`.

## Watch out for

- There is no company detail endpoint in use. The details page looks through the application list, up to `MAX_LOOKUP_PAGES`. See [known gaps](../known-gaps.md).
- The active details tab is the URL hash. `LegacyLinkBridge` also reads hashes, so do not reuse its names.
- CSV cells that start with `=`, `+`, `-` or `@` are prefixed to stop spreadsheet formulas. Keep this in any new export.
- Invitation rules live in `src/shared/validation/invitation.validation.ts`. The file in this feature only re-exports them.

## Tests

`tests/routing-security.test.mjs`, `tests/data-display.test.mjs`, `tests/applications.test.mjs`
