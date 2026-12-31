# Module: tenants

**Code:** `src/features/tenants/`

## Purpose

Owns company selection, the company workspace, company applications and the registration API. Other features read the selected company from here.

## Main files

| File | Purpose |
|---|---|
| `TenantProvider.tsx`, `context.ts` | Selected company, and `useTenant()` |
| `directory.ts` | Company list, verified selection, single-company detection |
| `useWorkspace.ts` | Loads permissions, then the dashboard, for the selected company |
| `dashboard.ts` | Dashboard request and strict payload validation |
| `CompanyWorkspace.tsx`, `CompanyPicker.tsx` | Workspace content and company choice |
| `applications.ts`, `hooks/useCompanyApplications.ts` | Application list, search, status filter, suspend and reactivate |
| `components/Application*.tsx` | Application table, filters, statistics and review |
| `registration.ts`, `applicationFields.ts`, `timeZones.ts` | Registration requests, field definitions and time zone matching |
| `ResumePayment.tsx` | Requests a new payment link |

## Endpoints

| Method and path | Function |
|---|---|
| GET `tenants/` | `listCompanies` |
| GET `tenants/{id}/context/` | `selectCompany` |
| GET `tenants/{id}/dashboard/` | `loadDashboard` |
| GET `tenants/applications/` | `listApplications` |
| POST `tenants/applications/{id}/suspend/`, `reactivate/` | `decide` |
| POST `tenants/registration/`, `check-code/`, `verify/`, `resume/` | `registration.ts` |
| GET `tenants/time-zones/` | `loadTimeZones` |

Contracts: [companies](../../../VMS-Backend/docs/contracts/tenants.md), [onboarding](../../../VMS-Backend/docs/contracts/onboarding.md).

## Permissions and isolation

- `TenantLayout` keys `TenantProvider` by account email and the workspace by company ID. Changing either one discards all previous state.
- `selectCompany` and `loadDashboard` reject a payload whose ID differs from the requested company.
- The dashboard loads only with `organization.manage` or `organization.branch`.
- `can_manage` in the application list comes from the server. `useCompanyApplications(true)` treats a missing `can_manage` as lost platform access.

## Watch out for

- The workspace section is the `?section=` query value. An unknown or forbidden section falls back to `overview`.
- `soleCompany` opens a company automatically only when the server count is exactly one.
- A pending company cannot be activated by hand. Only verified payment does that.
- Application statuses are defined once in `types/application.types.ts`, and their labels in `constants/`.
- `src/features/platform` reuses this feature's hook, types and labels. Check it when you change them.

## Tests

`tests/tenants.test.mjs`, `tests/dashboard.test.mjs`, `tests/applications.test.mjs`
