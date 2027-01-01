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

In Branches and plants, authorized administrators select the **Branch access** shield icon in the Actions column beside **Edit**. A separate dialog identifies the branch and asks for the member email and access change. **Apply** saves the change and closes the dialog; **Cancel** closes it without saving.

Branches show active usage against the paid plan before opening a form. At the limit, the page explains how to free capacity or review the plan and disables Add branch. Refresh usage rechecks the allowance independently of search and pagination.

Departments, employees and gates display the selected location in the Branch / plant table column. Editing a department shows this location read-only because it is fixed at creation. Saving an edit sends only changed fields; saving unchanged values makes no request. The active-only branches request populates the Add/Edit dropdown; it is separate from the resource table request.

Record saves retain the open form on a conflict and display the backend explanation, including plan capacity failures. A successful save closes it and refreshes the list.

The employee page shows plan capacity before creation. At the employee limit, Add employee, Import CSV and Import corrected CSV are disabled with guidance to free capacity or review the plan. Existing records remain editable.

The Gates page checks the paid gate allowance before opening Add gate. At capacity, Add gate is disabled and one short message explains how to free capacity or upgrade; Refresh rechecks and existing gates remain editable.

After an employee CSV is processed, its modal closes, the employee list refreshes, and an import result appears on the main page. Rejected rows remain available under View details with Import corrected CSV; request failures keep the upload dialog open.

Roles and access places Create role and eligible Manage member actions beside its title, wrapping beneath it on narrow screens. Actions remain gated by verified permissions.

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
