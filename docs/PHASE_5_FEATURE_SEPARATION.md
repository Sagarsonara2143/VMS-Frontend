# Phase 5 — Feature Separation Report

## 1. Previous Feature Architecture

After Phase 4, route modules worked cleanly, but feature-specific page views (`PlatformCompaniesView`, `PlatformPlansView`, `WorkspaceCompaniesView`, `WorkspaceApplicationsView`, `WorkspaceSubscriptionView`, `SubscribeRoute`) still lived together inside `src/app/routes/RouteViews.tsx`. Additionally, `src/features/roles/RolePanel.tsx` rendered `<MasterPanel />` twice when the roles list was expanded.

## 2. Identified Architectural Issues

1. **Feature page logic in `RouteViews.tsx`:** Platform, billing, and tenant page presentation were coupled to the router layer.
2. **Duplicate `<MasterPanel />` bug:** `RolePanel.tsx` rendered `<MasterPanel company={company} grants={grants} />` both at the top of the section (lines 94–95) and again inside `{page && <> ... </>}` (lines 108–109), duplicating the Organization settings UI whenever roles were expanded.
3. **Registration ownership:** `RegistrationPage.tsx` lived in `src/pages/auth/` despite belonging to the tenant onboarding flow (and held a 1-line uncommitted edit passing `justVerified` to `ChoosePlan`).

## 3. Updated Feature Architecture

Every route-level screen now lives inside its owning feature's `pages/` directory, and `RouteViews.tsx` contains only authentication/routing transition wrappers. All existing contract-test service paths remain untouched.

## 4. Updated Feature Folder Structure

```text
src/features/
├── auth/        # Context, hooks, guards, pages, components, session.ts, resetLink.ts
├── billing/
│   ├── pages/
│   │   ├── CheckoutReturnPage.tsx
│   │   ├── ChoosePlanPage.tsx
│   │   ├── PlansPage.tsx
│   │   └── SubscriptionPage.tsx
│   ├── Billing.tsx
│   ├── ChoosePlan.css
│   ├── ChoosePlan.tsx
│   ├── CustomerPortal.tsx
│   └── client.ts
├── masters/
│   ├── MasterPanel.tsx
│   └── api.ts
├── platform/
│   └── pages/
│       └── CompaniesPage.tsx
├── roles/
│   ├── RolePanel.tsx        # Duplicate MasterPanel fixed
│   └── access.ts
└── tenants/
    ├── pages/
    │   ├── RegistrationPage.tsx (re-exports src/pages/auth/RegistrationPage.tsx)
    │   ├── TenantApplicationsPage.tsx
    │   └── TenantWorkspacePage.tsx
    ├── CompanyApplications.tsx
    ├── CompanyFields.tsx
    ├── CompanyPicker.tsx
    ├── CompanyTimeZone.tsx
    ├── TenantProvider.tsx
    ├── applicationFields.ts
    ├── applications.ts
    ├── context.ts
    ├── directory.ts
    ├── registration.ts
    └── timeZones.ts
```

## 5. Feature Responsibilities

- **`auth`:** Authentication lifecycle, MFA, recovery codes, password reset, route/permission guards.
- **`platform`:** Provider-level company management page composing tenant `CompanyApplications`.
- **`tenants`:** Tenant context/provider, company directory/picker, registration, tenant workspace, applications.
- **`billing`:** Plan catalog management, plan selection, Stripe checkout return/cancel, customer subscription portal.
- **`roles`:** Tenant-scoped role viewing, creation, assignment, and revocation.
- **`masters`:** Tenant-scoped branches, departments, designations, employees/hosts, and gates management.

## 6. Page and Component Responsibilities

| Page | Owning Feature | Composes |
|---|---|---|
| `CompaniesPage` | `platform` | `CompanyApplications` (`platform`, `billing`) |
| `PlansPage` | `billing` | `PlansPanel` |
| `ChoosePlanPage` | `billing` | `ChoosePlan` (plus safe missing-token state) |
| `CheckoutReturnPage` | `billing` | `CheckoutReturn` |
| `SubscriptionPage` | `billing` | `CustomerPortal` |
| `TenantWorkspacePage` | `tenants` | `CompanyPicker` + `RolePanel` (keyed by `selected.id`) |
| `TenantApplicationsPage` | `tenants` | `CompanyApplications` |
| `RegistrationPage` | `tenants` (re-export) | `src/pages/auth/RegistrationPage.tsx` |

## 7. Feature Dependency Relationships

- `app/routes/*` → `features/*/pages/*` and `layouts/*`
- `platform/pages/CompaniesPage` → `tenants/CompanyApplications` + `auth/hooks/useAuth`
- `tenants/pages/TenantWorkspacePage` → `tenants/CompanyPicker` + `roles/RolePanel`
- `roles/RolePanel` → `masters/MasterPanel`
- `shared/*` remains completely independent of all feature modules.

## 8. API Service Organization

All existing API service paths (`shared/services/api/*`, `features/auth/session.ts`, `features/billing/client.ts`, `features/masters/api.ts`, `features/roles/access.ts`, `features/tenants/*.ts`) were preserved unchanged to guarantee 100% compatibility with the 27 contract tests and backend contracts. Zero duplicate HTTP clients were introduced.

## 9. Route and Layout Changes

- `src/app/routes/platform.routes.tsx` now imports `CompaniesPage` and `PlansPage` directly.
- `src/app/routes/tenant.routes.tsx` now imports `TenantWorkspacePage`, `TenantApplicationsPage`, and `SubscriptionPage` directly.
- `src/app/routes/auth.routes.tsx` now imports `CheckoutReturnPage` directly.
- `src/app/routes/RouteViews.tsx` was trimmed to auth/routing transition wrappers (`HomeRedirect`, `LoginRoute`, `RegisterRoute`, `RecoveryRoute`, `VerifyMfaRoute`, `RecoveryCodesRoute`, `SubscribeRoute`).
- `PlatformLayout` and `TenantLayout` remain unchanged and contain zero feature page rendering.

## 10. MasterPanel Investigation and Resolution

- **Finding:** `src/features/roles/RolePanel.tsx` rendered `<MasterPanel company={company} grants={grants} />` unconditionally at lines 94–95 (for `organization.manage` or `organization.branch`), and rendered the **exact same component a second time** inside `{page && <> ... </>}` at lines 108–109.
- **Resolution:** Removed the duplicate render at lines 108–109. Authorized users now see exactly one `Organization settings` (`MasterPanel`) whether or not the roles list is expanded.

## 11. Files Created, Modified, Moved and Removed

### Created
- `src/features/platform/pages/CompaniesPage.tsx`
- `src/features/billing/pages/PlansPage.tsx`
- `src/features/billing/pages/ChoosePlanPage.tsx`
- `src/features/billing/pages/CheckoutReturnPage.tsx`
- `src/features/billing/pages/SubscriptionPage.tsx`
- `src/features/tenants/pages/TenantWorkspacePage.tsx`
- `src/features/tenants/pages/TenantApplicationsPage.tsx`
- `src/features/tenants/pages/RegistrationPage.tsx`
- `docs/PHASE_5_FEATURE_SEPARATION.md`

### Modified
- `src/features/roles/RolePanel.tsx` (removed duplicate `<MasterPanel />`)
- `src/app/routes/platform.routes.tsx`
- `src/app/routes/tenant.routes.tsx`
- `src/app/routes/auth.routes.tsx`
- `src/app/routes/RouteViews.tsx`

### Removed
- None

## 12. Preserved Uncommitted Changes

- `src/features/billing/ChoosePlan.tsx` — untouched
- `src/features/billing/ChoosePlan.css` — untouched
- `src/pages/auth/RegistrationPage.tsx` — untouched (preserves `justVerified` prop edit; re-exported via `src/features/tenants/pages/RegistrationPage.tsx`)

## 13. Security and Tenant Isolation Considerations

- `session.ts` and `resetLink.ts` remain untouched.
- `RolePanel` stays keyed by `selected.id` inside `TenantWorkspacePage`, guaranteeing clean role and master-data resets on company switch.
- `CompanyApplications` stays keyed by `identity.email` on both platform and tenant pages.
- Route guards (`ProtectedRoute`, `PermissionGuard`) and backend authorization contracts are unchanged.

## 14. Automated Test Results

| Command | Result |
|---|---|
| `npm run typecheck` | Passed (0 errors) |
| `npm run lint` | Passed (0 errors, 0 warnings) |
| `node --test tests/*.test.mjs` | Passed (27/27 contract tests) |
| `npm run build` | Passed (`dist/` built in 203ms) |

## 15. Manual Test Results

Interactive browser smoke testing against a live backend was not executed in this CLI session (provider/tenant UI clicks, company switching, roles/masters expansion, checkout/registration flows).

## 16. Remaining Issues and Blockers

- `src/App.css` and `src/features/billing/ChoosePlan.css` are still loaded for legacy classes until Phase 6 (Tailwind CSS migration).

## 17. Architectural Decisions

1. **Re-exporting `RegistrationPage.tsx`:** Avoids moving a file with pre-existing uncommitted user changes while establishing clean feature ownership in `src/features/tenants/pages/`.
2. **Keeping service files at existing paths:** Preserves all 27 Node contract tests without churn or breaking imports.
3. **Retaining `RouteViews.tsx`:** Keeps declarative route files component-free for strict ESLint Fast Refresh compliance.

## 18. Preparation Required for Phase 6

Phase 6 (Tailwind CSS Migration) can now convert remaining legacy classes in `src/App.css` and `src/features/billing/ChoosePlan.css` to Tailwind CSS v4 utilities using the centralized `--vms-*` semantic tokens, verify zero remaining references, and remove unused CSS/template assets.
