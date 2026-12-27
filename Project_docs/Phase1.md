# VMS V9 — Phase 1 frontend overview

**Task 6 — [Tenant roles](../../VMS-Backend/docs/contracts/roles.md).** Choose a company to load effective permissions. Company roles appears only with view access. Create custom roles and grant or revoke them for existing members with the corresponding permissions. Changing company clears role data. Role schema, RLS, initial administrator provisioning and live verification remain pending.

**Task 5 — Company selection.** After sign-in, choose an active company from the paginated [tenant directory](../../VMS-Backend/docs/contracts/tenants.md). Switching clears the previous context and cancels pending selection. Reloading the list or signing out clears selection. PostgreSQL schema, RLS and real membership verification remain pending. Provisioning and branch access follow separately.

**Task 4 — Recovery and MFA.** [Development contract](../../VMS-Backend/docs/contracts/recovery.md). Use Forgot password for email recovery. First-time authenticator setup requires the backend dependencies, key and approved schema. Save single-use backup codes when shown. Verify with a local mail catcher and synthetic account before rollout.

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
