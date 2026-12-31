# Module: organization and roles

**Code:** `src/features/masters/`, `src/features/roles/`

## Purpose

Maintains branches, departments, designations, employees and gates for the selected company, plus its roles, permissions and assignments.

## Main files

| File | Purpose |
|---|---|
| `masters/api.ts` | Resource labels, list, save and branch access requests |
| `masters/MasterPanel.tsx` | One screen for all five resources |
| `masters/EmployeeImportDialog.tsx`, `EmployeeImportDirectory.tsx` | CSV import form, results and available codes |
| `masters/employeeImport.ts` | Import limits, request, result validation and template |
| `masters/constants/master.constants.ts` | Branch, employment and gate options |
| `roles/access.ts` | Permission codes, `can`, `canAssign` and role requests |
| `roles/RolePanel.tsx` | Role list, creation, grant and revoke |

## Endpoints

All are under `tenants/{company}/`.

| Method and path | Function |
|---|---|
| GET, POST `{resource}/` and PATCH `{resource}/{id}/` | `list`, `save` |
| POST `branches/{id}/access/` | `setAccess` |
| POST `employees/import/` | `importEmployees` |
| GET `permissions/` | `loadPermissions` |
| GET, POST `roles/` | `loadRoles`, `createRole` |
| POST `roles/{id}/grant/`, `roles/{id}/revoke/` | `assign` |

Contracts: [organization](../../../VMS-Backend/docs/contracts/masters.md), [employee import](../../../VMS-Backend/docs/contracts/employee-import.md), [roles](../../../VMS-Backend/docs/contracts/roles.md).

## Permissions

| Code | Allows |
|---|---|
| `organization.manage` | All company locations |
| `organization.branch` | Employees and gates at assigned branches |
| `roles.view`, `roles.create`, `roles.assign` | Role screens and actions |

`canAssign` denies system roles, empty roles and any role that holds a permission the user does not have.

## Watch out for

- An unknown permission code fails validation and blocks the workspace. Add a new code to `capabilities` before the backend returns it.
- `loadPermissions` rejects a response for another company.
- Grant and revoke options are shared by both features in `src/shared/constants/access.constants.ts`.
- Record lookups load all active records. If the saved record is not among them, it appears as "Current selection" so that an edit keeps it.
- Import is never retried automatically. The server decides what is valid, and the file formats named in the dialog must match the contract.
- Records are deactivated, not deleted.
- `CompanyWorkspace` must render `MasterPanel` exactly once. This was [BUG-003](../testing/bug-register.md).
- Open and close the record and role forms with `showEditor`, which clears the last message. This was [BUG-005](../testing/bug-register.md).

## Tests

`tests/masters.test.mjs`, `tests/master-panel.test.mjs`, `tests/employee-import.test.mjs`, `tests/file-upload.test.mjs`, `tests/roles.test.mjs`, `tests/role-panel.test.mjs`
