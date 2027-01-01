# Documentation update log

One entry for every code or documentation change, newest first. This is the only place for task history.

## Entry format

```text
## YYYY-MM-DD — Task title

**Changed:** what changed in behavior or structure
**Why:** the reason
**Files:** main code files
**Docs:** documents updated
**Verification:** exact commands and results, or "not run" with the reason
**Browser check:** flow and result, or "not run" with the reason
**Follow-up:** open work, risks or backend changes, or none
```

More work on the same task on the same day updates its entry instead of adding another.

---


## 2027-01-01 — Accept the explicit gate operation permission

**Changed:** The role capability validator accepts security.gate and shows Operate assigned gates. Delegation still requires the caller to hold the permission; protected roles remain protected.
**Why:** Newly provisioned backend administrator templates include the approved guard capability. An unknown permission previously blocks the workspace, so the client must recognize it before backend rollout.
**Files:** features/roles/access.ts and tests/roles.test.mjs.
**Docs:** Organization module, frontend/backend phase plans and backend gate/registration contracts.
**Verification:** npm run lint passed; npm test passed 151 tests; npm run build and npm run check:docs passed. Backend API tests are recorded in its update log. Browser check not run: no browser tool available.
**Checklist:** Existing role/session/API helpers reused; no session, automatic retry, routing, dependency or visual layout change. New-code response validated; held-permission delegation and wrong-company denial remain covered.
**Follow-up:** Gate management, purpose/type settings, registration and induction screens remain pending. New backend APIs alone do not complete frontend Steps 7–9.


## 2026-12-31 — Align role creation with the page title

**Changed:** RolePanel renders the shared PageHeader with company description and Create role/Manage member actions. Removed the separate action row and duplicate ready-state role heading in CompanyWorkspace.
**Why:** Create role sat between the heading and table instead of alongside the title.
**Files:** RolePanel, CompanyWorkspace, role-panel tests.
**Docs:** Organization module, workspace flow and this log.
**Verification:** Frontend lint, 150 tests, build and documentation checks passed. Header tests cover creation permission present/absent and preserve form error/cancel regressions. Backend role urls/views and contract confirm GET permissions, GET/POST roles and POST grant/revoke match frontend consumers. Live authenticated backend calls were not made.
**Browser check:** Not run: no browser tool available.
**Checklist:** Reused PageHeader/PageActions and existing forms. No backend, API, permission, session, tenant isolation or retry changes. Header actions stack at narrow widths.
**Follow-up:** Visual browser verification.


## 2026-12-31 — Gate plan allowance before adding

**Changed:** Gate lists return gate_capacity using the same shared logic as employee capacity. Add gate is disabled while loading/unknown, without a paid allowance or when the gate limit is reached. The page uses one concise message and Refresh. Editing/deactivation remains available; creation enables when capacity returns.
**Why:** Users could fill a gate form only to receive a plan-limit conflict on save.
**Files:** Backend organization service/endpoint and tests; frontend masters API, MasterPanel and tests.
**Docs:** Organization modules, API contract, workspace flow and update logs.
**Verification:** Frontend lint, 148 tests, build and documentation checks passed. Backend 35 database-free tests and Django system check passed. Added PostgreSQL gate capacity regression, not run because isolated database credentials are unavailable; backend pytest/Ruff remain unavailable. Backend documentation check passed.
**Browser check:** Not run: no browser tool available.
**Checklist:** Reused capacity selector, authorized scope, status validation, Alert and PageActions. Counts ignore list filters and remain tenant-scoped. Branch operators receive status only. No schema/migration, retry, authentication, new endpoint or plan-limit bypass.
**Follow-up:** Verification incomplete until PostgreSQL and browser checks run; run backend Ruff in the configured environment.


## 2026-12-31 — Compact import feedback and clear stale results

**Changed:** Import results show a small heading, concise added/existing/attention counts and one next step. View details holds row numbers, validation errors, directory setup and status guidance. Removed repeated explanations and nested alerts. Main actions are compact, with Dismiss. Master saves use the common toast without a duplicate Changes saved line. Reloading the list clears old import results; the import callback then sets the latest result.
**Why:** The previous result card repeated guidance and kept stale import errors visible after later saves.
**Files:** EmployeeImportDialog, MasterPanel, data-display and master-panel tests.
**Docs:** Organization module, workspace flow and this log.
**Verification:** Frontend lint, 142 tests, build and documentation checks passed. Regression verifies details are collapsed and retained, overview text is concise, and a later employee save removes stale results without duplicate inline success feedback.
**Browser check:** Not run: no browser tool available.
**Checklist:** Reused native details, DataTable and existing toast policy. No data, API, authentication, capacity or retry changes. Corrected-import capacity gating and all row correction guidance remain available.
**Follow-up:** Visual browser verification.


## 2026-12-31 — Shared API toast notifications

**Changed:** Installed react-hot-toast 2.6.1 as requested, with one global accessible/dismissible ApiToaster. Common API helpers show validated POST/PATCH success and actionable GET/write failures. Identical errors reuse one toast. Reads, health polling and internal session preparation stay quiet; recovered 401 attempts do not show false errors. Import feedback reflects created/rejected counts and checkout messages do not claim payment confirmation. Inline field and page errors remain available.
**Why:** Provide consistent, concise feedback across API actions without adding duplicate notifications in each feature or exposing sensitive response details.
**Files:** package.json/lock, App, ApiToaster, API notification service/constants, common client, session request wrapper and notification regression tests.
**Docs:** App-shell/auth modules, UI kit, sign-in/session flow and this log.
**Verification:** `npm install react-hot-toast --cache /private/tmp/vms-npm-cache --fetch-retries=0 --fetch-timeout=30000` completed with 0 audit vulnerabilities. Frontend lint, 140 tests, build and documentation checks passed. Tests cover public writes, read failures, cancellation, malformed responses, safe messages, import counts, CSRF failure, authentication recovery and denied writes. npm reported the pre-existing Vitest engine constraint against the environment's Node 25.1.0; checks passed.
**Browser check:** Not run: no browser tool available.
**Checklist:** User explicitly authorized the dependency. Used semantic tokens and Button for dismissal. No backend/API-contract changes, token storage, request-body logging or retry changes. The notification option is stripped before fetch; session recovery produces one final notification and preserves rejection for inline handling.
**Follow-up:** Browser check of notifications, keyboard dismissal and visibility above dialogs at mobile/desktop widths.


## 2026-12-31 — Friendly duplicate employee upload summary

**Changed:** Repeated uploads show Duplicate entries found with one grouped existing-entry message and collapsed duplicate row numbers. Codes repeated within a file have separate guidance. Other field errors remain in the correction table. Existing-only duplicate results omit Import corrected CSV and direct users to Edit; records remain unchanged.
**Why:** Repeating the same duplicate message for every row made an already imported file look like a system failure and encouraged repeated uploads.
**Files:** EmployeeImportDialog, MasterPanel, employeeImport grouping helper/constants and tests.
**Docs:** Organization module and this log.
**Verification:** Frontend lint, 132 tests, build and documentation checks passed. Tests cover duplicate grouping, mixed/unknown errors, preservation of original results, compact rendering and omission of corrected-import action for existing-only duplicates.
**Browser check:** Not run: no browser tool available.
**Checklist:** Reused Alert, DataTable and existing API result. Grouping recognizes only the backend's two known duplicate messages; unknown messages remain visible. No backend, contract, record mutation, permission, limit or retry changes.
**Follow-up:** Browser verification.


## 2026-12-31 — Employee capacity disables add and import

**Changed:** Employee lists expose paid capacity status independent of search/pagination. Managers receive active count/limit; branch operators receive status only. Main-page messaging explains full, missing and unavailable capacity. Add employee, Import CSV and Import corrected CSV are disabled until capacity is available, including after an import fills the allowance. Existing edits remain available. Import results explain that HTTP success means file processing, not all rows created, and direct existing-code corrections to Edit.
**Why:** Successful HTTP responses with rejected rows were mistaken for successful employee creation, and users could open creation flows after plan capacity was exhausted.
**Files:** Backend organization service/endpoint and tests; frontend masters API, MasterPanel, EmployeeImportDialog and tests.
**Docs:** Organization modules, backend organization contract, frontend workspace flow and update logs.
**Verification:** Frontend lint, 129 tests, build and documentation check passed. Backend 34 database-free tests and Django system check passed. Added PostgreSQL regression for company-scoped, search-independent employee capacity; not run because isolated test database credentials are unavailable. Backend pytest/Ruff remain unavailable. Backend documentation check passed.
**Browser check:** Not run: no browser tool available.
**Checklist:** Reused capacity selector, authorized scope and Alert/PageActions. Tenant ID and status/count consistency validated in frontend. No price or company count disclosure to branch users, schema/migration change, automatic write retry, new endpoint or limit bypass. Tests cover manager/operator gating, refresh, full capacity after import and wrong-company metadata.
**Follow-up:** Verification incomplete until PostgreSQL and browser checks run; run backend Ruff in the configured environment.


## 2026-12-31 — Close import modal after processing

**Changed:** A processed employee import closes the modal and refreshes employees. Its counts and rejected-row details appear on the main page, with Import corrected CSV and Dismiss result actions. Request failures keep the modal open.
**Why:** Users requested returning directly to the employee list after importing, without losing partial import results.
**Files:** MasterPanel, EmployeeImportDialog and master panel regression tests.
**Docs:** Organization module, workspace flow and this log.
**Verification:** Frontend lint, 121 tests, build and documentation check passed. Regression tests cover modal closure and retained page results for complete and partial imports.
**Browser check:** Not run: no browser tool available.
**Checklist:** Reused EmployeeImportSummary and existing list reload. No API, authentication, tenant isolation, backend or retry changes. Rejected-row guidance stays available after closing.
**Follow-up:** Browser verification.


## 2026-12-31 — Clarify partial employee import results

**Changed:** Import results identify complete, partial and fully rejected outcomes. Rejected records display Row 11 rather than an ambiguous bare number. Added a CSV row explanation and guidance that employment status accepts active/leave/resigned while record deactivation uses is_active=false.
**Why:** A result of nine created and one rejected was mistaken for eleven errors; the network screenshot also shows the normal unauthorized-refresh-success sequence.
**Files:** `EmployeeImportDialog.tsx`, `tests/data-display.test.mjs`, `tests/employee-import.test.mjs`
**Docs:** Organization module and this log.
**Verification:** Frontend lint, 119 tests, build and documentation check passed. New tests cover row 11 as one rejected record and an authentication-rejected import refreshing once before returning its result. Existing tests forbid retries after permission denial or ambiguous transport failure.
**Browser check:** Not run: no browser tool available. Screenshot's first request is unauthorized, followed by refresh and a successful import; the exact token rejection cause is not independently verified.
**Checklist:** Reused existing result rendering and API/session flow. No authentication, backend, schema, allowed-status or API-contract changes. Successful rows remain created; the user is guided to reimport rejected rows only.
**Follow-up:** Browser verification.


## 2026-12-31 — Avoid canceled import directory replay requests

**Changed:** Employee import directory loading now waits one microtask and checks cancellation before launching its three parallel reads, matching master list/dropdown loading. StrictMode's immediate development replay starts one request per directory resource rather than canceling an initial batch.
**Why:** The screenshot shows three canceled requests followed by successful 200 responses, which look like API failures in DevTools.
**Files:** `EmployeeImportDirectory.tsx`, `tests/master-panel.test.mjs`
**Docs:** Organization module and this log.
**Verification:** `npm run lint`, `npm test` (117/117), `npm run build` and `npm run check:docs` passed. Regression simulates immediate effect replay and asserts exactly three requests, one per resource, with no error state.
**Browser check:** Not run: no browser tool available.
**Checklist:** Existing API calls, parallel reads and abort cleanup preserved; no caching, auth changes, retries, backend or dependency changes. Genuine navigation/unmount cancellations remain enabled.
**Follow-up:** Browser verification; canceled requests can still appear when closing the dialog or during hot reload.


## 2026-12-31 — Compact employee CSV import guidance

**Changed:** Replaced the full-width template button with a small outlined Download CSV action beside a short download/fill/upload instruction. Labelled the file section Upload completed CSV. Collapsed directory setup and CSV rules; missing directory records and lookup failures expand setup automatically. Kept Import employees as the primary footer action.
**Why:** Reduce visual clutter and distinguish downloading a template from uploading and importing employees.
**Files:** `EmployeeImportDialog.tsx`, `EmployeeImportDirectory.tsx`, `tests/data-display.test.mjs`
**Docs:** Organization module and this log.
**Verification:** `npm run lint`, `npm test` (116/116), `npm run build` and `npm run check:docs` passed. Regression covers collapsed, accessible setup guidance; existing upload/import checks retained.
**Browser check:** Not run: no browser tool available.
**Checklist:** Reused Button, FileUploader and native details. Kept keyboard access, errors, file validation, directory links and import results. No API, permission, tenant isolation or backend changes.
**Follow-up:** Visual browser verification.


## 2026-12-31 — Visible branch field and changed-only PATCH payloads

**Changed:** Renamed the location column Branch / plant. Department editors display the saved branch read-only with an explanation that it is fixed at creation. Editable branch dropdowns retain the saved label during loading. Master edits send only normalized changed fields, including unchecked flags and cleared optional text; unchanged edits send no request. Plan flag updates also send only changed flags.
**Why:** The hidden department branch field confused users, and sending unchanged fields could overwrite unrelated values.
**Files:** `src/features/masters/MasterPanel.tsx`, `fields.ts`, billing client and PlansPanel, master and plan tests.
**Docs:** Organization and billing modules, workspace flow and this log.
**Verification:** `npm run lint`, `npm test` (115/115), `npm run build`, `npm run check:docs` passed. Regression tests assert the read-only saved branch, no-op edit, changed-only name PATCH, cleared optional text, unchecked booleans and isolated plan flags.
**Browser check:** Not run: no browser tool available.
**Checklist:** Reused TextField and existing API modules. No backend, API contract, permission, tenant isolation or schema changes. Department branch immutability preserved. Create requests still include complete form values.
**Follow-up:** Browser verification.


## 2026-12-31 — Show selected branches and avoid immediate duplicate reads

**Changed:** Department, employee and gate responses include read-only branch name/code, displayed in their tables. Related branches are preloaded within scope; saves reuse the validated branch object. Master and lookup effects defer requests by one microtask so immediate StrictMode replay cancels before sending the first request. Genuine in-flight cancellations on navigation/hot reload remain enabled.
**Why:** The department's selected branch was absent from the table. Screenshot red requests have canceled status followed by HTTP 200, consistent with development effect cleanup rather than server failures.
**Files:** Backend organization serializers, service and tests; frontend MasterPanel, masters API validator, test harness and tests.
**Docs:** Organization modules, organization contract, workspace flow and update logs.
**Verification:** Frontend lint/build passed; 113 frontend tests passed, including immediate effect replay for both list and branch dropdown requests. Backend 33 database-free tests and Django system check passed. Added a PostgreSQL branch label regression, not run because isolated database credentials are unavailable. Backend Ruff/pytest remain unavailable. Both documentation checks passed.
**Browser check:** Not run: no browser tool available; the authenticated localhost URL was not accessed.
**Checklist:** Reused DataTable and existing scoped branch validation. No new endpoint, dependency, migration, authentication changes, read cache or write retry. Read-only fields reject submitted values; labels are loaded inside scope and avoid per-row lookup requests.
**Follow-up:** Verification is incomplete until PostgreSQL and browser checks run; run backend Ruff in the configured environment.


## 2026-12-31 — Show branch capacity before creation

**Changed:** Branch lists expose company-wide active count and paid limit to organization managers. The main branches page shows usage and a clear limit/missing-plan message, with Refresh usage. Add branch stays disabled while loading or blocked, and enables when capacity returns. Existing edit and access actions remain available.
**Why:** Users should see plan limits before filling a form that cannot save. Filtered or paginated row counts cannot establish usage.
**Files:** Backend organization service, endpoint and tests; frontend masters API, MasterPanel and tests.
**Docs:** Organization modules, organization contract (backend), workspace flow (frontend), update logs.
**Verification:** Frontend lint, build and 110 tests passed. Backend 32 database-free tests passed with `venv/bin/python manage.py test src.organization_app.tests.test_masters src.organization_app.tests.test_employee_import --noinput` under synthetic test settings; Django system check passed. Added a PostgreSQL regression for search-independent company capacity, not run because isolated test database credentials are unavailable. Ruff/pytest are absent from the existing backend venv. Both documentation checks passed.
**Browser check:** Not run: no browser tool available.
**Checklist:** Reused Alert, PageActions and paid capacity selector; kept authorization, tenant filters and RLS. Metadata carries the tenant ID and frontend validates it. No new endpoint, schema, migration or limit bypass. Tests cover full/over/zero/missing capacity, refresh, hidden capacity for branch operators and wrong-company metadata.
**Follow-up:** Verification is not complete until the PostgreSQL regression and browser flow run in the configured environment; run backend Ruff there as well.


## 2026-12-31 — Company subscription cards match Plans and pricing

**Changed:** The company detail subscription picker now uses the same compact admin PlanGrid variant as Plans and pricing. It shows the plan name, code, publication state, price, limits and module indicators, with Choose this plan in the footer.
**Why:** Replace the tall subscription cards with the existing Plans and pricing presentation requested for this page.
**Files:** `src/features/billing/Billing.tsx`
**Docs:** `docs/modules/billing.md`, this log.
**Verification:** `npm run lint`, `npm test` (103/103), `npm run build` and `npm run check:docs` passed. Existing PlanGrid tests cover the reused compact cards and loading, empty and retry states. No new tests for this presentation-only change.
**Browser check:** Not run: no browser automation tool is available.
**Checklist:** Reused PlanGrid and AdminPlanCard without duplicated markup. Existing selection, busy, payment confirmation and link generation behavior preserved. API, tenant isolation and permissions unchanged; no backend changes needed.
**Follow-up:** Visual browser verification.


## 2026-12-31 — Explain master creation conflicts accurately

**Changed:** Missing paid capacity and reached active record limits now return distinct safe explanations in the existing HTTP 409 conflict envelope. Frontend displays these details, retains the form and uses a neutral fallback for old responses. Added an immediate ref guard against repeated saves.
**Why:** The backend used one empty conflict for several causes; the frontend incorrectly implied duplicates or dependencies even when capacity was the cause. The screenshot alone cannot establish which condition affects the local account.
**Files:** Backend organization exceptions, service and endpoint; frontend master panel and API error parsing; regression tests in both repositories.
**Docs:** Organization module, organization API contract (backend), workspace flow (frontend), update logs.
**Verification:** Backend: 30 tests passed using `venv/bin/python manage.py test src.organization_app.tests.test_masters src.organization_app.tests.test_employee_import --noinput` with synthetic test settings; Django system check passed during the test run. The capacity-response regression failed before the fix. `pytest` and `ruff` are not installed in the existing venv; no dependencies installed. PostgreSQL integration tests not run because no isolated test database credentials are available. Frontend: `npm run lint`, `npm test` (103/103), `npm run build` passed. Documentation checks passed in both repositories.
**Browser check:** Not run: no browser automation tool available; local account's exact blocking condition remains unverified.
**Checklist:** Reused response failure builder and validationMessage. No schema, migrations, new endpoints, permission, tenant boundary or plan limit changes. Existing status and error code preserved; safe details populate the existing errors field. No database records deleted and no write retries added.
**Follow-up:** Run Ruff and PostgreSQL integration tests in the configured development environment; retry the local request to see its specific capacity or record conflict.


## 2026-12-31 — Branch table details and access icon

**Changed:** Edit and Branch access use matching outlined icon-only buttons with accessible names and hover titles, matching the company directory action style. Added Location type and Address columns, so all branch Add/Edit fields are represented in the table. Addresses wrap and location types use shared labels.
**Why:** Keep the access action compact and show the details entered when creating a branch.
**Files:** `src/features/masters/MasterPanel.tsx`, `tests/master-panel.test.mjs`
**Docs:** Organization module, company workspace flow and this log.
**Verification:** `npm run lint`, `npm test` (101/101), `npm run build` and `npm run check:docs` passed.
**Browser check:** Not run: no browser automation tool is available in this session.
**Checklist:** Reused Button, DataTable and branch option constants; responsive table and accessible action label preserved. API, permissions and tenant isolation unchanged.
**Follow-up:** Visual browser verification; no backend work needed.

## 2026-12-31 — Branch access action and separate dialog

**Changed:** Branch access is a separate action beside Edit in the Actions column. It opens a shared FormDialog for the selected branch instead of expanding a form under every row. Cancel clears the message; success closes the dialog and refreshes records; access denial closes it. The action retains its existing permission checks.
**Why:** Keep access management separate from creating and editing branch details, with a compact table.
**Files:** `src/features/masters/MasterPanel.tsx`, `tests/master-panel.test.mjs`
**Docs:** `docs/modules/organization.md`, `docs/flows/company-workspace.md`, this log.
**Verification:** `npm run lint`, `npm run build`, `npm test` (100/100) and `npm run check:docs` passed. Tests cover the separate dialog, Cancel, permission gating and existing Edit behavior.
**Browser check:** Not run: this session has no browser automation tool available.
**Checklist:** Reused FormDialog, TextField, SelectField and Button; semantic styles and busy states preserved. API and tenant isolation unchanged. No backend work needed.
**Follow-up:** Browser verification at 375, 768 and 1440 px.

## 2026-12-31 — Old errors no longer stay after a form is closed

**Changed:** Opening or closing a record form or a role form now clears the last message. Before, after a failed save and Cancel, the error stayed on the page, and in record forms it also appeared in the next form.
**Why:** Bug found in the browser check of the merged screens.
**Files:** `src/features/masters/MasterPanel.tsx`, `src/features/roles/RolePanel.tsx`, `tests/master-panel.test.mjs`, `tests/role-panel.test.mjs`, `tests/mount.mjs`
**Docs:** `docs/testing/bug-register.md` (BUG-005), `docs/testing/README.md`, `docs/modules/organization.md`, and the browser check result of the merge entry below
**Verification:** The 4 new tests failed without the fixes and pass with them. `npm run lint` and `npm run build` passed. `npm test` passed, 98 of 98. `npm run check:docs` passed.
**Browser check:** In Chrome at desktop width with the real backend and synthetic data, on Designations. After a duplicate code and Cancel, the page had no message, and both a new form and an edit form opened without an error. A later save still showed "Changes saved." On Roles and access, the page had no message after Cancel for a duplicate role name and for an unknown member, and a later change still showed "Assignment updated." No console errors.
**Follow-up:** none

## 2026-12-31 — Employee import and shared workspace UI merged into project standards

**Changed:** Merged `main` into `project-standards`. This adds the employee CSV import, `WorkspaceShell`, `FormDialog`, `SearchForm`, `FileUploader`, `CopyChip` and shared CSV helpers by Chitranshi Gourana, and removes unused files. Providers who open `/workspace` now go to the platform area. Conflicts keep the new layouts with the shared dropdowns, option constants, color tokens and on-demand page loading. Record dropdowns stay enabled while loading, so their value is always submitted. Status labels use semantic tokens, so their shades differ slightly from `main`. Removed color tokens that nothing uses.
**Why:** Bring the new screens under the project standards.
**Files:** `src/app/routes/`, `src/features/masters/`, `src/features/roles/`, `src/features/tenants/`, `src/features/platform/`, `src/features/auth/`, `src/shared/`, `src/styles/tokens.css`, `eslint.config.js`, `tests/lazy-routes.test.mjs`
**Docs:** `docs/guides/ui-kit.md`, `docs/guides/development.md`, `docs/modules/`, `docs/known-gaps.md`, `docs/TASK-ROUTER.md`, `Project_docs/Phase1-Implementation-Plan.md`. The cleanup audit moved to `docs/archive/`. Task history from the README and phase documents was not carried over.
**Verification:** ESLint, the type check, the Vite build and `check-docs.mjs` passed. Node tests passed, 94 of 94, including a new check that providers cannot open the company workspace.
**Browser check:** In Chrome with the real backend, a temporary database and synthetic data. Passed: employee import with accepted and rejected rows, wrong file type and missing columns, record forms, branch access, roles, access by role, the provider redirect, active and suspended colors, error messages with the backend stopped, and the mobile sidebar with the keyboard. No horizontal scroll at 375, 768 and 1440 px on 10 screens. No console errors. The company dropdown was checked with a simulated response, because a user can belong to only one company. Found one bug, fixed in the entry above. Not run: Stripe payments, sending an invitation, loading messages, and pending and closed colors.
**Follow-up:** Lookups load every page of records, see [known gaps](known-gaps.md).

## 2026-12-31 — Color tokens replace hex values

**Changed:** Replaced every hex color in component class names with a named token of the same value. ESLint now blocks hex colors in `.ts` and `.tsx` files.
**Why:** Close a UI kit gap so that a color is changed in one place. The appearance is unchanged.
**Files:** `src/styles/tokens.css`, `src/index.css`, `eslint.config.js`, `src/shared/constants/metric.constants.ts`, `src/shared/components/`, `src/layouts/PlatformLayout.tsx`, `src/features/platform/`, `src/features/roles/RolePanel.tsx`, `src/features/tenants/CompanyPicker.tsx`
**Docs:** `docs/guides/ui-kit.md`, `docs/known-gaps.md`
**Verification:** `npm run lint` passed. `npm test` passed, 61 of 61. `npm run build` passed. `npm run check:docs` passed.
**Browser check:** In Chrome, all 26 replaced classes gave the same computed colors, gradients and shadows with the old and new CSS. Viewed at desktop width against a temporary mock API: companies, the invite dialog and company details. Not viewed: roles, company selection, registration steps, the real backend and mobile widths.
**Follow-up:** Palette colors and `workspace.css`, see [known gaps](known-gaps.md).

## 2026-12-31 — Shared dropdowns in workspace forms

**Changed:** Replaced the 6 native dropdowns in the organization, roles and company selection screens with the shared component. Added `SelectField`, a labelled dropdown that matches `TextField`. Lookups now say "No matching records" when a search finds nothing, option names start with a capital letter, and the branch access dropdown has a visible label. ESLint now blocks native `<select>` and `<table>` outside `shared/components/ui`.
**Why:** Close a UI kit gap so that all forms look and behave the same. Submitted values are unchanged.
**Files:** `src/features/masters/`, `src/features/roles/RolePanel.tsx`, `src/features/tenants/CompanyPicker.tsx`, `src/shared/components/forms/`, `src/shared/constants/access.constants.ts`, `eslint.config.js`, `tests/data-display.test.mjs`
**Docs:** `docs/guides/ui-kit.md`, `docs/modules/organization.md`, `docs/known-gaps.md`
**Verification:** `npm run lint` passed. `npm test` passed, 61 of 61. `npm run build` passed. `npm run check:docs` passed.
**Browser check:** Production build in Chrome at desktop width, against a temporary mock API. Passed: choosing a company, editing an employee including a change of branch, department and status, a new gate starting with no preselected values, revoking branch access, granting a role, blocked submission with a message when a choice is missing, no matches, mouse and keyboard selection. Not run: the real backend and mobile widths.
**Follow-up:** Focus after a missing choice, see [known gaps](known-gaps.md).

## 2026-12-31 — GitHub check for tests

**Changed:** GitHub Actions runs the documentation check, lint, tests and build on every pull request and on pushes to `main`.
**Why:** The rule to test before finishing was only a written instruction. The developer approved an automatic check, matching the backend.
**Files:** `.github/workflows/tests.yml`
**Docs:** `docs/testing/README.md`
**Verification:** On Windows, in a clean copy after `npm ci`: `npm run check:docs`, `npm run lint` and `npm run build` passed, and `npm test` passed, 61 of 61. The workflow has not run on GitHub or Linux.
**Browser check:** not run, because no application code changed.
**Follow-up:** Push and confirm the first run. An administrator must then require the job in a branch rule on `main`.

## 2026-12-31 — Route pages load on demand

**Changed:** Platform, workspace, registration and plan selection pages now download when first opened. Added a loading bar during page downloads and an error page with reload. Sign-in, MFA and recovery stay in the main script so a failed download cannot lose one-time codes.
**Why:** Every visitor downloaded the whole application on the sign-in screen. The main script went from 668 kB to 444 kB (207 kB to 144 kB compressed).
**Files:** `src/app/router.tsx`, `src/app/routes/`, `src/shared/components/feedback/RouteErrorPage.tsx`, `tests/lazy-routes.test.mjs`
**Docs:** `docs/modules/app-shell.md`, `docs/guides/development.md`, `docs/guides/ui-kit.md`, `docs/known-gaps.md`
**Verification:** `npm run lint` passed. `npm test` passed, 60 of 60. `npm run build` passed without the earlier bundle size warning. `npm run check:docs` passed.
**Browser check:** Production build in Chrome at desktop width, against a temporary mock API. Passed: signed-out direct link and return after sign-in, company list, details, browser back, plans, all three workspace pages with no company selected, `#subscribe` with the token removed from the URL, `#register`, and the error page with one script missing. Not run: the real backend, a selected company, mobile widths, and the loading bar on a slow connection.
**Follow-up:** none

## 2026-12-31 — AI instructions, documentation and checks aligned with Morinox

**Changed:** Added a short `AGENTS.md` that all AI tools share, and a `CLAUDE.md` that imports it. Moved the full standard to `ai_coding_rules.md` with the same section numbers, corrected its folder structure to match the code, and added §29–32 for the UI kit, constants, lists and verification. Added a task router, module and flow documents, a UI kit guide, a testing guide, templates, Claude commands, review agents and a documentation checker. ESLint now blocks direct `fetch`, browser storage, console output, browser alerts and imports against the dependency direction.
**Why:** Follow the working practice of the Morinox project and match the structure of the VMS backend. Task history was repeated in three files, and no document explained how the features work.
**Files:** `AGENTS.md`, `CLAUDE.md`, `ai_coding_rules.md`, `.claude/`, `scripts/check-docs.mjs`, `tests/docs.test.mjs`, `eslint.config.js`, `package.json`, `.gitignore`. No file in `src/` changed.
**Docs:** `README.md`, everything under `docs/`, `Project_docs/Phase1.md`, `Project_docs/Phase1-Implementation-Plan.md`. Phase reports moved to `docs/archive/`, and `docs/qa/` to `docs/testing/`.
**Verification:** `npm run lint` passed. `npm test` passed, 57 of 57. `npm run build` passed with the existing bundle size warning. `npm run check:docs` passed. Each new lint rule was confirmed to fail on a bad sample.
**Browser check:** not run, because no application code changed.
**Follow-up:** Code that does not meet the standard yet is listed in [known gaps](known-gaps.md).

---

## Earlier tasks

Moved unchanged from the README and phase documents. These entries were not dated. Statements about pending work describe the state when each was written.

**Task 17.1 — Onboarding and checkout corrections.** Invitations and registration share company validation. Provider invitations are audited and limited to 20 requests per hour per administrator and one per recipient per minute. Registration uses a six-digit code valid for ten minutes with five incorrect guesses per issue. A completed resend replaces the old code. Checkout resumes on the reserved plan and cycle. Switching cycles allows comparison only while reserved. Local billing automation now lives under `scripts/database/` in the backend. Verify invitation denial, cooldown and delivery failure, OTP expiry, resend, replay and database retry, and both monthly and annual reservations. Complete a browser run after restoring the frontend dependencies. Review local database setup separately before applying any changes.

**Task 17 — Company workspace.** The company workspace uses a desktop sidebar and a mobile drawer with account controls in the footer. The header shows breadcrumbs and API status. Directory and role links follow server permissions. Company applications and Billing retain their own routes. A single active membership opens automatically after server verification. Company administrators see active organization counts, purchased limits, paid or grace dates and Stripe portal access. Branch users see scoped records. Organization and role tools have separate navigation. Platform management remains separate. Deploy the read-only `GET /api/v1/tenants/{tenant_id}/dashboard/` endpoint before the frontend. No schema or package changes are required. Verify automatic entry, empty and denied states, navigation, logout and fresh permissions after switching. Local Chrome verified administrator entry and navigation. Include a second tenant and a restricted branch user in pre-release isolation testing.

**Task 16 — Sandbox verification.** Reviewed the four billing column grants and published two existing monthly offers. The registration check detected a duplicate company code. The existing pending application resumed by email. Cancelling Stripe Checkout left the company pending and retrying reused the session. A signed replay test with mocked persistence confirmed a single activation call. Stripe confirmed the USD 30 monthly sandbox invoice. Three events produced one activation, one membership and one client administrator grant. Email setup and first sign-in succeeded. The return page directs the user to their inbox and sign-in. It does not report real-time settlement. A new registration using a previously unused inbox and annual billing remain unverified.

**Company code validation.** Deploy the reviewed `tenant_app.0005_registration_code_lookup` policies before the API and React update. Run `python manage.py check_tenant_setup` under the restricted runtime role. Registration checks the company code on the first step and again before sending mail. A duplicate highlights Company code and preserves the draft. Choose Resume payment to request a replacement link for a pending application. Test concurrent submissions, case variants, stale responses and the mobile error state.

**Task 15 — Paid self-service onboarding.** Register while signed out, verify the administrator email and choose a published monthly or annual plan. The private email link resumes pending payment for seven days. A verified [Stripe subscription](../../VMS-Backend/docs/contracts/stripe.md) provisions the company and its administrator automatically. The email setup link lets the administrator set a password once within 30 minutes. Each customer email belongs to one company. Platform super admins use Companies and Plans and pricing without a personal company. No free trials or manual approval.

**Deployment and verification.** Coordinate both releases. Review the [schema, grants and catalog instructions](../../VMS-Backend/docs/contracts/billing.md) before enabling payment. Publish eligible offers after checking prices and limits. Test [registration](../../VMS-Backend/docs/contracts/onboarding.md), cancelled checkout, duplicate settlement, invitation recovery, renewal grace, expiration and suspension with restricted PostgreSQL and Stripe sandbox. Existing subscribers keep their plan terms. Live payments remain disabled.

**[Email delivery](../../VMS-Backend/docs/local-mail.md).** Django supports Gmail delivery (`VMS_EMAIL_MODE=smtp`), a private interactive terminal preview without delivery (`console`) or a local catcher (`local`). After public verification, Django attempts a multipart receipt. Keep the receipt to resume checkout. Platform administrators can search Companies by code. Verified payment triggers the password setup email. Keep all mail credentials on the backend. For Gmail, use only recipient addresses you control.

**Task 11 — [Verification email and resend](../../VMS-Backend/docs/local-mail.md).** Verify shows expiry and resend timers from Django. Use Resend code without re-entering details. After a successful resend use the newest email for that application. Test the countdown, rate limits, failure recovery and one-use verification using a local mail catcher.

**Task 10 — [API responses and sessions](../../VMS-Backend/docs/contracts/responses.md).** Update the frontend and backend together. The shared client validates success, message and data before passing payloads to features. Forms display server validation errors. Keep access tokens in memory for up to 15 minutes and discard the JSON refresh copy. The HttpOnly cookie rotates until seven days after login. Verify simultaneous expiry, denied refresh and logout.

**Task 8 — [Organization settings](../../VMS-Backend/docs/contracts/masters.md).** Select a company with organization access to maintain branches, departments, designations, employee hosts and gates. Use Edit to deactivate a record. Restricted operators need a branch grant and the branch permission. The connection indicator confirms basic connectivity only. For directory HTTP 503 see [database setup](../../VMS-Backend/docs/tenant-setup.md). Migrations have been prepared but remain unapplied. Browser verification, imports, gate QR and guard scheduling are pending.

**Task 6 — [Tenant roles](../../VMS-Backend/docs/contracts/roles.md).** Choose a company to load effective permissions. Company roles appears only with view access. Create custom roles and grant or revoke them for existing members with the corresponding permissions. Changing company clears role data. Role schema, RLS and live verification remain pending.

**Task 5 — Company selection.** After sign-in, choose an active company from the paginated [tenant directory](../../VMS-Backend/docs/contracts/tenants.md). Switching clears the previous context and cancels pending selection. Reloading the list or signing out clears selection. PostgreSQL schema, RLS and real membership verification remain pending. Branch access is covered by Task 8.

**Task 4 — Recovery and MFA.** [Development contract](../../VMS-Backend/docs/contracts/recovery.md). Use Forgot password for email recovery. First-time authenticator setup requires the backend dependencies, key and approved schema. Save single-use backup codes when shown. Verify with an authorized test inbox and synthetic account before rollout.

**Task 3 — Development sessions.** [Session contract](../../VMS-Backend/docs/contracts/session.md). The page restores the session on load, signs in with email and password, displays the authenticated email and signs out. Keep Vite and Django on the same browser origin through the proxy. Run `node --test tests/*.test.mjs` for client contract tests. Live verification requires the approved backend schema. Production auth remains disabled.

**Task 2 — Identity and sign-in layout.** The responsive email and password form uses one global email per account. Tenant membership is separate. Task 3 connects the form to the development API. Check the connection independently below the form.

**Task 1 connectivity** — The React connection screen uses the [Django health contract](../../VMS-Backend/docs/contracts/health.md) through the Vite proxy. The developer reported a connection. Independent live verification remains open.  This work covers parts of steps 2–4. Verify the loading state, unavailable service, database failure, retry and successful connection against Django before closing the task.

The refactoring phases and the companies screen redesign are described in [archive/](archive/FRONTEND_REFACTORING_REPORT.md).
