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
| `security.gate` | Operate explicitly assigned gates; assignment and current branch access remain server requirements |
| `roles.view`, `roles.create`, `roles.assign` | Role screens and actions |

`canAssign` denies system roles, empty roles and any role that holds a permission the user does not have.

## Watch out for

- RolePanel owns its PageHeader, company description and Create role/Manage member actions. CompanyWorkspace does not render another ready-state role heading. The existing backend provides permissions, role list/create and member grant/revoke APIs.

- Gates show a concise allowance message and disable Add gate while usage is loading/unknown, missing or at the plan limit. A short limit message guides deactivation or upgrade. Refresh rechecks capacity and Edit remains available. Gate and employee capacity share validation, including company identity and count/status consistency.

- Master record saves rely on the shared success toast instead of a second Changes saved page message. List reloads clear old import results, so later edits and searches do not retain stale warnings.

- Repeated employee uploads show a compact Import result summary with added, existing and correction counts. Existing-code duplicates and repeated codes inside one CSV are counted separately, with row numbers and other validation details behind View details. Other field errors remain visible, including errors on duplicate rows. Existing-only duplicates offer Dismiss result rather than another corrected-import action; users edit existing employees in the table. Unknown error messages stay in the normal error table.

- Employee usage appears above search. Add employee, Import CSV and Import corrected CSV are disabled while allowance is loading/unknown, missing, or full. Refresh usage rechecks capacity, and successful imports/saves refresh it. Edit remains enabled. Company managers see active counts and allowance; branch operators see capacity status only.

- Import summaries show concise outcome counts and one next step; row errors, setup help and status guidance remain in a collapsed View details section. Errors use explicit CSV Row labels; a row number is not an error count. Employment status errors explain valid choices and the separate is_active flag. After a processed import, the modal closes and the result appears on the employee page, including partial or fully rejected results. Only rejected rows should be reimported using Import corrected CSV. Request failures keep the modal open.

- Employee import starts with a compact Download CSV template action and upload guidance. Directory setup/codes and format rules are disclosed on demand; missing directory records or a lookup error open the setup section automatically. Import remains the only primary action and does not run on file selection.

- Branch-owned tables label the saved location as Branch / plant. Department edit forms show it read-only because the relationship is fixed at creation; employee and gate editors preserve the saved branch label while lookup options load.
- Master PATCH requests compare normalized writable form values to the saved row and send only changes, including unchecked booleans and cleared optional text. Unchanged edits close with No changes to save and make no request. Create requests still send the complete form.

- Department, employee and gate tables display the saved branch name/code from API response fields, without loading dropdown options for each row. Master list, dropdown and employee import directory effects defer the request by one microtask, allowing immediate development StrictMode cleanup to finish before sending a duplicate. Navigation and hot reload can still cancel active requests safely.

- Branches show company-wide plan usage above search. Add branch is disabled while loading, when capacity metadata is unavailable, without a paid allowance, or at/above the limit. The banner explains the reason and offers Refresh usage. Existing branch edits and access actions stay available. Capacity metadata is validated against the current company and refreshed on every list reload after saves.

- Save conflicts show the backend's safe `non_field_errors`, including missing paid capacity and reached plan limits. Unknown conflicts use a neutral fallback instead of claiming a duplicate. A request ref blocks rapid duplicate submissions before React rerenders.

- The branch table includes all Add/Edit fields: name, code, location type, address and active status. Location types use the shared option labels, and addresses wrap within the column.

- Branch access has its own labelled outlined shield icon button beside the matching outlined Edit icon in the Actions column, visible only with both `organization.manage` and `roles.assign`. It opens a separate FormDialog for the selected branch. Cancel clears the message; successful submission closes the dialog and refreshes records.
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

## Registration integration status

The [backend gate contract](../../../VMS-Backend/docs/contracts/gate-security.md) and [registration/induction contract](../../../VMS-Backend/docs/contracts/visitor-registration.md) are available. The role client validates and labels security.gate. Purpose/type settings, gate security management, visitor intake and induction screens are not yet connected. Do not infer operational access from organization management or present development content as approved policy.
