# VMS V9 — Phase 1 frontend overview

**Step 7 progress — [Employee CSV import](../../VMS-Backend/docs/contracts/employee-import.md).** Employees and hosts now has a shared Import CSV dialog and downloadable UTF-8 template. The shared file/attachment uploader supports drag-and-drop, selected-file details, replace/remove controls and inline errors. Result screens now provide an enabled corrected-file action and directory setup links; uppercase employment statuses are accepted. CSV parsing accepts common header labels and comma, semicolon or tab separators. Up to 100 rows and 256 KiB are accepted; valid rows are created and row errors are shown. Duplicate codes, including repeats within the file, are rejected without overwriting records. Tenant/branch permissions, plan limits and audit writes reuse employee maintenance. 71 database-free backend tests, 20 temporary PostgreSQL checks and 77 frontend tests passed; type-check, lint and build passed. No migrations or packages were added. Browser import acceptance, direct XLSX import, visitor masters, gate QR and guard assignments remain pending.

**Current local foundation verification — [results and commands](../../VMS-Backend/docs/foundation-verification.md).** Django checks passed; all recorded migrations are applied and there are no planned migration operations. The restricted runtime role passed directory setup and role/organization/gate RLS metadata checks. 71 database-free backend tests, 20 synthetic PostgreSQL checks and 77 frontend tests passed; frontend type-check, lint and build also passed. Temporary fixtures verified authentication and two-company/branch boundaries without changing application records. Browser acceptance, full deployed-policy verification and pilot approval remain pending. Earlier task notes below describe historical implementation status; migration-pending statements do not describe this verified local database. Next: numbered step 7 organization/gate completion, then step 8 visitor registration.

**Task 17.1 — Onboarding and checkout corrections.** Invitations and registration share company validation. Provider invitations are audited and limited to 20 requests per hour per administrator and one per recipient per minute. Registration uses a six-digit code valid for ten minutes with five incorrect guesses per issue. A completed resend replaces the old code. Checkout resumes on the reserved plan and cycle. Switching cycles allows comparison only while reserved. Local billing automation now lives under `scripts/database/` in the backend.

**Task 17 — Company workspace.** The company workspace uses a desktop sidebar and a mobile drawer with account controls in the footer. The header shows breadcrumbs and API status. Directory and role links follow server permissions. Company applications and Billing retain their own routes. A single active membership opens automatically after server verification. Company administrators see active organization counts, purchased limits, paid or grace dates and Stripe portal access. Branch users see scoped records. Organization and role tools have separate navigation. Platform management remains separate. Deploy the read-only `GET /api/v1/tenants/{tenant_id}/dashboard/` endpoint before the frontend. No schema or package changes are required.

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

**Task 1 connectivity** — The React connection screen uses the [Django health contract](../../VMS-Backend/docs/contracts/health.md) through the Vite proxy. The developer reported a connection. Independent live verification remains open. 

Phase 1 delivers the visitor journey from registration through check-out. Start with a controlled pilot for 2–5 companies, then complete the remaining P1 capabilities.

## Early pilot

- Establish the React and TypeScript project structure, shared UI, routing, API integration and automated checks.
- Support tenant onboarding, authentication, roles, branch access and master data.
- Enable smartphone and assisted visitor registration, consent capture and safety induction.
- Support host approval and digital QR gate passes.
- Let gate staff verify passes and record entry, exit and re-entry.
- Provide core reports, audit history and privacy controls.

## Remaining Phase 1 work

- Expand multi-branch operations, the host portal, invitations and appointments.
- Support contractors, personal assets, basic material and vehicle tracking.
- Add emergency roll calls, incident reporting, shift management and offline synchronization.
- Complete billing, tenant branding and support ticket workflows.

## Release readiness

Verify tenant isolation, permissions, security and the full visitor journey before the pilot. Expand rollout after the pilot meets stability and security criteria.

Scope follows the VMS V9 BRD v1.0, PRD v1.0 and Detailed Development Specification v3.0, section 17.
