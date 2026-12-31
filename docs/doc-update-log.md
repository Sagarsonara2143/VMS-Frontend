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
