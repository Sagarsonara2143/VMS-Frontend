# VMS V9 — Phase 1 frontend implementation plan

**Step 7 progress — [Employee CSV import](../../VMS-Backend/docs/contracts/employee-import.md).** Employees and hosts now has a shared Import CSV dialog and downloadable UTF-8 template. The shared file/attachment uploader supports drag-and-drop, selected-file details, replace/remove controls and inline errors. Result screens now provide an enabled corrected-file action and directory setup links; uppercase employment statuses are accepted. CSV parsing accepts common header labels and comma, semicolon or tab separators. Up to 100 rows and 256 KiB are accepted; valid rows are created and row errors are shown. Duplicate codes, including repeats within the file, are rejected without overwriting records. Tenant/branch permissions, plan limits and audit writes reuse employee maintenance. 71 database-free backend tests, 20 temporary PostgreSQL checks and 77 frontend tests passed; type-check, lint and build passed. No migrations or packages were added. Browser import acceptance, direct XLSX import, visitor masters, gate QR and guard assignments remain pending.

**Current local foundation verification — [results and commands](../../VMS-Backend/docs/foundation-verification.md).** Django checks passed; all recorded migrations are applied and there are no planned migration operations. The restricted runtime role passed directory setup and role/organization/gate RLS metadata checks. 71 database-free backend tests, 20 synthetic PostgreSQL checks and 77 frontend tests passed; frontend type-check, lint and build also passed. Temporary fixtures verified authentication and two-company/branch boundaries without changing application records. Browser acceptance, full deployed-policy verification and pilot approval remain pending. Earlier task notes below describe historical implementation status; migration-pending statements do not describe this verified local database. Next: numbered step 7 organization/gate completion, then step 8 visitor registration.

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

**Status** — In progress. Dependency changes require separate approval.

Phase 1 covers two milestones. Steps 1–14 deliver a controlled pilot for 2–5 companies. Steps 15–23 complete the remaining Phase 1 workflows and prepare for wider rollout. A successful pilot alone does not complete Phase 1.

## How to use this plan

- Work through the numbered steps in order by default. Each step lists prerequisites so independent work can start when its inputs are ready.
- Treat each checkbox as a deliverable. Record the implementation reference, verification results and outstanding decisions alongside the related PRD requirement in the team's approved tracking system.
- Use [Phase1.md](Phase1.md) for the overview, the [BRD](VMS_V9_BRD_v1.0.pdf) for business decisions, the [PRD](VMS_V9_PRD_v1.0.pdf) for requirements and acceptance criteria, and the [development specification](VMS_V9_Detailed_Development_Specification_v3.0%20%281%29.pdf) for workflow and technical detail. PR numbers below refer to the PRD.
- Follow [AGENTS.md](../AGENTS.md) and the root exclusion policy. The sequence and file locations below are proposals. Confirm unresolved business rules with product owners and request or response formats with the backend team. Proposed REST examples are insufficient to finalize an integration.

## Implementation rules for every step

1. Inspect the relevant existing code and tests. Confirm designs, permissions, backend behavior and failure cases before coding. Obtain required approval for architectural changes, packages, deletions, authentication changes and deployment work.
2. Keep routing and provider composition in `src/app`, page assembly in `src/pages`, business behavior in `src/features` and domain-independent code in `src/shared`. Paths below are relative to `src/` unless identified as root files.
3. Create only files with a current consumer. Use typed feature services, hooks and components. Export public feature interfaces through `index.ts`. Keep local UI state local, shareable filters in the URL and remote records in the approved server-state layer.
4. Implement loading, empty, success, validation, denied, disabled and recoverable failure states where applicable. Preserve valid input on recoverable errors. Provide accessible names, keyboard operation, visible focus and understandable feedback.
5. Add behavior tests with synthetic data. For protected features, exercise allowed and denied actions across two tenants and two branches, including direct links and stale responses. Confirm server enforcement with integration tests.
6. Run the approved formatting, lint, type-check, relevant test and production build commands. Review the diff, record results and explain any unverified behavior before marking a step complete.

## Milestone A — Early live pilot

### 1. Confirm the pilot scope and contracts

**PR-46, PR-48–50 · Requires** product, design, backend and operations representatives.

- [ ] Map the provider, tenant administrator, host, security guard and visitor journeys to screens, actions, branch scope and acceptance criteria.
- [ ] Walk through one smartphone visit and one assisted visit from arrival through verified exit. Identify who can reject, correct or retry each action.
- [ ] Obtain the available OpenAPI definitions, error examples, state transitions, tenant resolution rules, session design, upload policy and notification behavior. Record missing contracts, owners and affected steps.
- [ ] Agree on pilot devices, supported browsers, languages, accessibility checks, incident contacts, outage procedure and release evidence. Confirm which functionality must be active at each pilot site.

**Done when** the team can distinguish approved decisions, proposed designs and blocked integrations. Each pilot journey has a responsible owner and a testable outcome.

### 2. Establish engineering checks

**PR-49 · Requires** step 1 and tooling approval. **Files** — root package manifest, TypeScript projects, ESLint, Vite, formatting and test configuration, Git exclusions and README.

- [ ] Verify the package manager, supported runtime and existing development, lint and build commands. Record baseline failures before editing.
- [ ] Explicitly enable strict TypeScript checks. Evaluate indexed access and optional property checks against the codebase. Align the source alias across TypeScript, Vite and tests.
- [ ] Configure Prettier, separate browser and tooling lint rules, and provide independent formatting, type-check and test commands. Review Vitest and React Testing Library for approval.
- [ ] Align environment exclusions with repository policy while preserving sanitized examples. Keep secrets out of frontend configuration.
- [ ] Add a bootstrap smoke test and document the exact commands used to reproduce verification.

**Done when** a clean development setup can start, format-check, lint, type-check, test and build the existing application. No starter behavior changes in this step.

### 3. Build the application shell and shared UI

**PR-36, PR-49 · Requires** step 2, approved navigation, branding and starter cleanup. **Files** — root `index.html`, `main.tsx`, `App.tsx`, `app/router`, `app/providers`, `layouts`, `styles`, `shared/components`.

- [ ] Retain React StrictMode, handle a missing mount element explicitly and compose application providers, routing and rendering error recovery.
- [ ] Replace approved demo content with the first real screen. Introduce public visitor, account and protected portal layouts as their routes become available. Handle unknown routes and failed page loads.
- [ ] Define theme, spacing, typography, focus and motion tokens. Build the first required buttons, inputs, field errors, progress indicators and empty states. Evaluate the proposed styling and accessible UI libraries before adoption.
- [ ] Establish mobile-first visitor screens, large tablet-friendly gate controls and desktop administration navigation. Introduce localized text, English fallback and branch-aware date/time display.

**Done when** direct links, reload, back navigation, keyboard navigation and error recovery work on the approved device matrix. No protected content appears during session initialization.

### 4. Establish API access and server-state handling

**PR-04, PR-46, PR-49 · Requires** steps 2–3 and approved API conventions. **Files** — `config/env.config.ts`, `shared/services/api`, `app/providers`, first consuming feature service.

- [ ] Validate required public configuration at startup. Centralize request headers, cancellation, timeouts, empty responses and safe error messages.
- [ ] Define typed contracts from the backend. Normalize field errors, authentication failures, forbidden actions, missing records, conflicts, throttling and service outages.
- [ ] Supply request context through application composition. Scope private records by session, tenant, applicable branch and query parameters. Evaluate TanStack Query before adoption.
- [ ] Cancel obsolete reads, reject late responses and prevent duplicate submissions. Use server-supported idempotency for eligible writes. Avoid automatic retries of unsafe operations.

**Done when** integration tests cover successful and malformed responses, cancellation, authorization failures, conflicts, network loss and duplicate clicks. Components contain no direct HTTP calls.

### 5. Implement sessions, MFA and permission checks

**PR-04–05 · Requires** step 4 and approved authentication design. **Files** — `features/auth`, `features/roles`, `pages/auth`, `app/providers`, `app/router`.

- [ ] Implement sign-in, password recovery, session restoration, logout, expiry and revocation according to the JWT access/refresh contract. Confirm credential transport, storage and applicable CSRF protections.
- [ ] Support configurable TOTP enrollment, verification, recovery codes and provider enforcement. Display server-directed attempt limits and challenge states.
- [ ] Coordinate refresh across simultaneous failures. Prevent refresh loops and late responses from restoring a logged-out session.
- [ ] Resolve system and custom permissions by action and applicable branch, department and object scope. Reuse checks for routes, navigation and controls. Handle a server denial even when the control was visible.

**Done when** tests cover expiry during concurrent requests, revoked sessions, MFA recovery, denied direct links and logout followed by another user's login. Previous private records must disappear.

### 6. Onboard companies and establish tenant boundaries

**PR-01–04 · Requires** step 5 and provisioning contracts. **Files** — `features/tenants`, `pages/provider`, `app/providers`.

- [ ] Test paid self-service onboarding and staff-assisted payment recovery. Capture company details, unique code, primary contact, locale and initial administrator. Handle duplicate codes, single-company identities, checkout retries and automatic activation.
- [ ] Show provisioning, activation and failure states from the server. Give authorized provider staff tenant search, status and initial usage views.
- [ ] Resolve permitted tenant and branch choices from the session. On switch, hide old content, cancel requests, clear scoped state and reload permissions and settings before rendering.
- [ ] Handle unavailable tenants, revoked membership and failed switches without falling back to stale content.

**Done when** two pilot companies can be provisioned independently. Switching during a slow request, refreshing a deep link or changing account cannot expose the other company's records.

### 7. Configure organization masters and gates

**PR-06–07 · Requires** step 6. **Files** — `features/masters`, `features/gates`, `pages/settings`, shared table and form controls.

- [ ] Implement branch, department, designation and employee maintenance, followed by visitor types, purposes, identity types, operating hours and applicable policies. Add other masters with their consuming workflows.
- [ ] Support employee CSV/Excel import using the approved template. Show validation failures by row, duplicate handling and the server's final import counts.
- [ ] Configure gates, types and guard assignments. Support generation, display, rotation and disabling of server-issued registration QR references.
- [ ] Keep public registration QR references distinct from individual visitor passes. Resolve the active tenant, branch and gate through the backend.

**Done when** an administrator can prepare a working gate and host directory. Disabled or rotated references fail safely, and guards cannot operate unassigned gates.

### 8. Build configured registration, consent and assisted entry

**PR-08–10, PR-34, PR-36 · Requires** step 7 and approved notice, field and upload rules. **Files** — `features/registration`, `features/privacy`, `pages/visitors`, `shared/components/forms`.

- [ ] Build form configuration for the approved visitor types and languages. Render conditional fields, host and purpose selection, identity requirements and upload controls using the same rules across entry paths.
- [ ] Show the applicable policy version and record the approved consent or other basis. Keep personal details out of URLs, analytics and diagnostic logs.
- [ ] Implement smartphone QR entry, guard-assisted no-phone entry and host/admin pre-registration with a scoped completion link. Capture the assisting actor and required evidence.
- [ ] Handle camera refusal, upload failure, expired links, interrupted drafts and duplicate submission. Route qualifying visitors through induction before final submission.

**Done when** equivalent inputs follow the same validation and approval rules across all paths. Pre-registration alone cannot issue an approved pass. A visitor without a phone can continue without printing.

### 9. Implement mandatory safety induction

**PR-15 · Requires** step 8 and approved safety content. **Files** — `features/induction`, registration and assisted-entry screens.

- [ ] Configure language, content version, required viewing, quiz questions, pass mark, attempt limit and applicable acknowledgements.
- [ ] Show progress, accessible playback controls, question feedback and the permitted retry path. Recover from interrupted playback using authoritative progress.
- [ ] Display the recorded result and capture score, attempt, timestamp and assisting actor through the service. Respect server decisions for failed or exhausted attempts.

**Done when** optional induction can be skipped only when allowed. Failed, incomplete or obsolete required induction cannot be bypassed by reloading or directly navigating to the next screen.

### 10. Deliver approvals and essential email notifications

**PR-11, PR-31 · Requires** steps 8–9, workflow rules and email delivery integration. **Files** — `features/approvals`, `features/notifications`, `pages/host`.

- [ ] Configure sequential approval steps by visitor type, department and applicable items. Show the current approver, history, deadlines and rejection reasons.
- [ ] Provide the pilot host inbox and an expiring, single-use email decision flow. Opening a link only displays the request. Require an explicit protected submission to decide.
- [ ] Show reminder, timeout, escalation, rejection and delivery-failure states from the server. Keep visitor and item decisions separate when shown together.
- [ ] Refresh the visitor and gate views through the agreed polling or event mechanism. Handle a decision already submitted from another device.

**Done when** email previews cannot approve visits, repeated decisions have no duplicate effect and pending or rejected requests cannot generate valid passes.

### 11. Issue and display digital visitor passes

**PR-13 · Requires** step 10 and the pass service. **Files** — `features/passes`, visitor and security views.

- [ ] Request the current server-issued opaque pass reference after approval. Display the permitted identity, branch, host, purpose, validity, safety and approved item details.
- [ ] Provide mobile QR display, configured template preview and authorized guard lookup for visitors without a device.
- [ ] Handle expired, cancelled, revoked and unavailable passes. Revalidate at the gate even if an older pass is still visible on a phone.

**Done when** only eligible visits have usable passes. Scanning an obsolete image cannot authorize a new entry. The QR payload does not expose raw visitor details.

### 12. Record gate entry, exit and re-entry

**PR-14, PR-36 · Requires** step 11 and movement policy. **Files** — `features/gate-operations`, `pages/security`.

- [ ] Build pending, approved, inside and history views. Support camera scanning, manual lookup and clear confirmation of the selected visitor and gate.
- [ ] Display server checks for approval, validity, induction and all enabled document, watchlist and item requirements. Show the permitted next action or a safe reason for refusal.
- [ ] Submit one movement per action and refresh occupancy after confirmation. Keep append-only movement history separate from current visit status. Show overstay as a flag.
- [ ] Apply configured same-day windows, re-entry limits and fresh approval rules. Preserve the authorized safety exit path if a pass expires while someone is inside.

**Done when** two guards scanning simultaneously cannot create duplicate movements. Entry and exit reconcile with occupancy. Re-entry adds a new event, and a completed visit cannot be silently edited.

### 13. Provide pilot reports, privacy controls and audit history

**PR-32, PR-34–35, PR-39 · Requires** steps 6–12 and agreed report definitions. **Files** — `features/dashboard`, `features/reports`, `features/privacy`, `features/audit`.

- [ ] Show scoped visit totals, pending approvals, current occupancy, movement history and overstays. Use server filtering, pagination and branch-local time boundaries.
- [ ] Display authorized audit details for configuration, consent, approvals, corrections and gate events. Redact restricted values.
- [ ] Provide privacy notice access, grievance contact and the approved intake path for data requests. Confirm retention and legal-hold behavior with the backend team.
- [ ] Instrument aggregate completion, approval delay, movement failures and service health through approved monitoring. Avoid visitor identifiers in analytics.

**Done when** a known set of synthetic visits reconciles across gate history, occupancy and reports. Restricted users cannot view audit details or another branch's results.

### 14. Validate and launch the controlled pilot

**PR-47–49 · Requires** steps 1–13, owner sign-off and separate release authorization. **Evidence** — test results, recovery exercise, operating guide and pilot decision record.

- [ ] Run the scenarios below on the agreed mobile, tablet and desktop environments. Include keyboard use, screen reader checks, camera denial, network interruption and slow responses.
- [ ] Measure visitor loading and API latency under documented conditions. Treat the PRD's typical 4G load under 2 seconds and normal API p95 under 300 ms as hypotheses pending validation.
- [ ] Obtain backend and operations evidence for tenant isolation, security review, dependency scanning, independent pre-production penetration testing, encrypted backups and tested restoration.
- [ ] Rehearse outage handling, escalation and rollback. Confirm monitoring, named support owners and criteria for pausing the pilot. Obtain approval before exposing live data.
- [ ] Onboard 2–5 selected companies in controlled increments. Record issues by journey and severity, fix release blockers and rerun affected checks.

| Pilot scenario | Expected evidence |
|---|---|
| Smartphone arrival through departure | Consent, induction, decision, pass, entry and exit form one traceable history |
| No phone or denied camera | Assisted registration and authorized manual lookup complete the same checks |
| Rejection, timeout or revoked pass | No unauthorized admission and a clear next action |
| Duplicate scan or interrupted submission | One accepted event and consistent occupancy after recovery |
| Different tenant or unassigned branch | Direct links and late responses reveal no unauthorized data |
| Outage or failed deployment | Staff follow the agreed fallback and recovery procedure |

**Done when** the named owners accept pilot evidence and residual risks. Record a go, pause or rollback decision. Keep all remaining P1 work visible.

## Milestone B — Complete Phase 1

The following steps can overlap pilot feedback once their dependencies are met. Reuse the pilot components, services and checks. Repeat affected pilot scenarios after each extension.

### 15. Complete multi-branch, host and communication workflows

**PR-02–04, PR-12, PR-31, PR-36 · Requires** steps 6, 7 and 10. **Files** — tenant, host, approval, branding and notification features.

- [ ] Complete branch administration, provider usage views, host work queues, delegation and reassignment. Preserve original and acting decision makers in history.
- [ ] Apply authorized tenant branding to portals, registration, notifications and passes. Reset branding on tenant change and provide accessible defaults.
- [ ] Configure default and tenant email delivery, templates, test delivery and failure visibility. Keep provider secrets on the backend. Verify language fallback and local times.

**Done when** a delegated approver can act only within the approved scope. Changing companies resets data, branding and communications settings without leaking previous values.

### 16. Add appointments and invitations

**PR-18–19 · Requires** steps 8, 10 and 15. **Files** — `features/appointments`, `features/invitations`, host and visitor pages.

- [ ] Build scheduling, guest details, validity, rescheduling and cancellation. Validate branch hours and applicable scheduling rules.
- [ ] Send and track guest-specific links. Show delivery failure and authorized resend. Resolve the invitation into the existing registration flow.
- [ ] Track fulfillment, expiry and no-show outcomes. Prevent duplicate visit creation from repeated link use.

**Done when** each guest follows the applicable registration, safety and approval rules. Expired or cancelled invitations cannot create an eligible visit.

### 17. Complete document collection, contractors and watchlists

**PR-16–17, PR-24 · Requires** steps 8–12 and approved access, expiry and override policies. **Files** — `features/documents`, `features/contractors`, `features/watchlist`.

- [ ] Configure required identity, company, NDA and permit evidence. Validate file type and size, display upload progress and use authorized private viewing.
- [ ] Track contractor eligibility, assignments, document verification and induction expiry. Surface unmet conditions before admission.
- [ ] Integrate provider-global and tenant-specific watchlist decisions at registration and entry. Apply configured warning or blocking behavior. Require authorization, reason and audit history for permitted overrides.

**Done when** missing or expired mandatory evidence blocks the relevant action. Unauthorized users cannot retrieve private files or reveal restricted match details.

### 18. Track personal assets, materials and vehicles

**PR-20–23 · Requires** steps 10–12 and item master definitions. **Files** — `features/assets`, `features/materials`, `features/vehicles`, gate and approval screens.

- [ ] Capture configured item declarations and basic vehicle information during registration. Show separate visitor and item approval outcomes.
- [ ] Record item checks at entry and exit. Compare declared, approved and observed items and flag discrepancies for authorized resolution.
- [ ] Provide basic material movement history linked to the visit. Keep advanced inventory integration and parking management outside this work.

**Done when** an approved visitor cannot silently bring an unapproved item through the workflow. A discrepancy has a visible owner, resolution and audit record.

### 19. Deliver emergency, incident and shift operations

**PR-25–27 · Requires** steps 12–13 and site safety procedures. **Files** — `features/muster`, `features/incidents`, `features/shifts`.

- [ ] Create branch-specific emergency rosters from confirmed occupancy. Show snapshot time, accounted and missing people, and authorized corrections.
- [ ] Support incident capture, permitted attachments, assignment, investigation, resolution, closure and authorized reopening with history.
- [ ] Configure shift times and guard assignments. Hand over outstanding incidents, active visits and unresolved discrepancies.

**Done when** a simulated emergency reconciles with gate records and a shift change preserves outstanding work. Guards cannot operate outside their assignments.

### 20. Implement basic offline gate operations

**PR-37 · Requires** steps 12 and 19, approved device storage policy and backend synchronization contract. **Files** — gate operations, security PWA and device-specific persistence.

- [ ] Show connectivity, last successful sync and pending events. Cache only approved, short-lived, device-scoped records in protected storage.
- [ ] Queue permitted entry and exit actions with event UUID, actor, occurrence time and required context. Keep queued movements visually distinct from server-confirmed movements.
- [ ] On reconnect, submit events for server revalidation and deduplication. Show accepted, failed and conflicting outcomes. Route unresolved conflicts to authorized supervisors.
- [ ] Define handling for logout, tenant switching, device loss, expired permissions and pending events before enabling offline writes. Never send one tenant's queue under another session.

**Done when** repeated reconnects produce one accepted event per UUID. Revoked access, expired passes, sequence conflicts and interrupted synchronization are handled without silent loss or cross-tenant display.

### 21. Complete subscriptions, billing and support

**PR-02, PR-28–30, PR-38–39 · Requires** steps 6, 13 and 15, commercial policies and provider integrations. **Files** — `features/subscriptions`, `features/billing`, `features/support`, provider pages.

- [ ] Display plan entitlements, usage, renewal dates and limits. Handle upgrades, downgrades, renewal, grace, suspension, reactivation and cancellation using server state.
- [ ] Show payment attempts, pending verification, invoices, applicable taxes, refunds and reconciliation history. Confirm payment through authoritative backend status before changing entitlements.
- [ ] Implement ticket creation, severity, attachments, assignment, comments, escalation, resolution, closure, reopening and history. Surface plan-based SLA clocks, notifications and performance reports.

**Done when** a browser payment redirect alone cannot mark an invoice paid. Subscription changes respect approved operational continuity rules. Support users see only authorized tickets and attachments.

### 22. Complete reporting, exports and privacy requests

**PR-32–35, PR-39 · Requires** steps 13 and 15–21. **Files** — reporting, export, privacy and audit features.

- [ ] Extend operational reports to the remaining P1 modules. Preserve authorized filters, branch scope and timezone across report views and exports.
- [ ] Support applicable CSV, Excel, PDF and JSON exports. Show queued, ready, failed and expired results. Check access again at download and record export activity.
- [ ] Complete verified access, correction, withdrawal, erasure and anonymization request workflows. Show retention decisions, legal holds, job status and audit outcomes from the backend.

**Done when** report rows reconcile with source records, exports contain only permitted fields, and expired or unauthorized downloads fail. Legal holds prevent prohibited actions.

### 23. Verify full P1 readiness and approve wider rollout

**PR-39, PR-46–50 · Requires** pilot results and all remaining P1 deliverables. **Evidence** — requirement coverage, regression results, operational readiness and release decision.

- [ ] Reconcile PR-01–39 and the P1 portions of PR-46–50 against implementation and test evidence. Revisit the BRD decision register. Assign unresolved items to owners for explicit disposition.
- [ ] Repeat pilot journeys with multiple branches, delegated approvals, contractor expiry, asset discrepancies, offline replay, emergency muster, billing restrictions and support escalation.
- [ ] Verify WCAG 2.2 AA targets, browser and PWA behavior, localization, measured performance, capacity, monitoring and plan-specific availability commitments.
- [ ] Obtain current security and disaster recovery evidence, including restore timing against approved recovery objectives. Retest remediation and rehearse rollback with operations.
- [ ] Update administrator, guard and support instructions. Record approvals, rollout cohorts, pause conditions and post-release monitoring responsibilities before expansion.

**Done when** all confirmed P1 requirements have acceptance evidence, release blockers are resolved and accountable owners authorize expansion. Deployment remains a separately approved action.

## Scope boundaries

Keep PR-40–45 and later portions of PR-46 outside this release. Examples include advanced appointment automation, inventory integrations, SMS/WhatsApp, advanced analytics, dedicated mobile apps, advanced offline features, live chat and public integration APIs. The product excludes zones, enterprise SSO, parking management and access-control hardware integrations.

The sequence does not commit dates, staffing, library versions or service guarantees. Estimate each step after its design, backend dependencies and approval requirements are known.
