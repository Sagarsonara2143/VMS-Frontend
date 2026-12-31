# Flow: company workspace

**Goal:** open one company and show only what the user may see.

**Code:** `src/layouts/TenantLayout.tsx`, `src/features/tenants/`

**Backend:** [tenant request authorization](../../../VMS-Backend/docs/flows/tenant-request-authorization.md)

## Steps

1. `/workspace` lists the user's companies. A single membership opens automatically.
2. `choose(id)` clears the current company, cancels any earlier choice and asks the server to verify the new one.
3. `useWorkspace` loads permissions, then the dashboard if the user has organization access.
4. The sidebar shows only the sections allowed by those permissions.
5. "Reload companies" or signing out clears the selection.

## Failure cases

| Case | Result |
|---|---|
| Company unavailable or access removed | Error, and no company selected |
| Payload belongs to another company | Rejected as invalid |
| Section not allowed | Overview is shown |
| Switching during a slow request | The old request is aborted and its result ignored |

## Rules to preserve

- Data from one company is never visible after switching to another.
- Permissions are loaded again for every company.
