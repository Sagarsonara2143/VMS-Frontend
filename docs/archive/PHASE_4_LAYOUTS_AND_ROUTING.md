# Phase 4 — Layouts & Centralized React Router Report

## 1. Previous Routing Architecture

Previously, navigation relied on a temporary `AuthFlow.tsx` component inside `src/App.tsx` that listened to `hashchange` events and conditionally rendered auth, registration, billing, platform admin, and tenant workspace views inside a single `AuthLayout`. There was no browser URL routing, no dedicated platform or tenant layout, and no 404 or unauthorized page.

## 2. Updated Routing Architecture

Centralized nested routing uses a single `createBrowserRouter` instance in `src/app/router.tsx`:

- `src/app/providers.tsx` mounts `<TooltipProvider>` and `<AuthProvider>` once.
- `src/app/App.tsx` mounts `<AppProviders><RouterProvider router={router} /></AppProviders>`.
- `src/main.tsx` is minimal and imports `./app/App.tsx`.
- Declarative route modules (`auth.routes.tsx`, `platform.routes.tsx`, `tenant.routes.tsx`) stay strictly free of React components for Fast Refresh compliance; thin route wrappers live in `src/app/routes/RouteViews.tsx`.

## 3. Complete Route Inventory

| Path | Layout | Access | View |
|---|---|---|---|
| `/` | None (root bridge) | Dynamic | `HomeRedirect` (role/status-aware redirect) |
| `/login` | `AuthLayout` | Public | `LoginRoute` (`LoginPage`) |
| `/register` | `AuthLayout` | Public | `RegisterRoute` (`RegistrationPage`) |
| `/forgot-password` | `AuthLayout` | Public | `RecoveryRoute` (`RecoveryPage`) |
| `/reset-password` | `AuthLayout` | Public | `RecoveryRoute` (`RecoveryPage`) |
| `/invite` | `AuthLayout` | Public | `RecoveryRoute` (`RecoveryPage`) |
| `/verify-mfa` | `AuthLayout` | MFA state | `VerifyMfaRoute` (`VerifyMfaPage`) |
| `/recovery-codes` | `AuthLayout` | Recovery codes state | `RecoveryCodesRoute` (`RecoveryCodesPage`) |
| `/subscribe` | `AuthLayout` | In-memory token | `SubscribeRoute` (`ChoosePlan`) |
| `/billing/return` | `AuthLayout` | Public | `CheckoutReturn (canceled={false})` |
| `/billing/cancel` | `AuthLayout` | Public | `CheckoutReturn (canceled={true})` |
| `/platform` | `PlatformLayout` | Provider | Redirect → `/platform/companies` |
| `/platform/companies` | `PlatformLayout` | Provider | `PlatformCompaniesView` (`CompanyApplications`) |
| `/platform/plans` | `PlatformLayout` | Provider + Billing | `PlatformPlansView` (`PlansPanel`) |
| `/workspace` | `TenantLayout` | Authenticated | `WorkspaceCompaniesView` (`CompanyPicker` + `RolePanel`) |
| `/workspace/applications` | `TenantLayout` | Authenticated | `WorkspaceApplicationsView` (`CompanyApplications`) |
| `/workspace/subscription` | `TenantLayout` | Authenticated | `WorkspaceSubscriptionView` (`CustomerPortal`) |
| `/unauthorized` | `AuthLayout` | Public | `UnauthorizedPage` |
| `*` | `AuthLayout` | Public | `NotFoundPage` |

## 4. Public and Protected Routes

- **Public:** `/login`, `/register`, `/forgot-password`, `/reset-password`, `/invite`, `/subscribe`, `/billing/return`, `/billing/cancel`, `/unauthorized`, `*`
- **State-gated auth steps:** `/verify-mfa` (requires `mfa_required`), `/recovery-codes` (requires `recovery_codes`)
- **Protected:** `/platform/*` (requires authenticated provider), `/workspace/*` (requires authenticated user)

## 5. Provider and Tenant Route Permissions

- `ProtectedRoute` handles `loading`, `unavailable`, `recovery_codes`, `mfa_required`, `logout_failed`, unauthenticated redirect (storing `location.pathname` in router `state.from`), and optional `requireProvider`.
- `PermissionGuard` enforces `requireBilling` on `/platform/plans` (redirecting unauthorized users to `/unauthorized`) and supports tenant-scoped `Permission` grants for UI controls.
- `LoginRoute` validates `state.from` via `safeInternalPath()` (`startsWith('/') && !startsWith('//')`) to prevent open redirects.

## 6. Layout Responsibilities

- **`AuthLayout`:** Branded split-screen layout with `<Outlet />` and `<ConnectionStatus />` (preserves existing VMS visual styling).
- **`PlatformLayout`:** Provider sidebar with `NavLink` active states, permission-filtered `Plans and pricing` link, account email badge, sign-out button, breadcrumb header, `<Outlet />`, and `<ConnectionStatus />`.
- **`TenantLayout`:** Workspace header with account email and sign-out button, logout-failure alert banner, `NavLink` navigation (`Companies`, `Company applications`, `Billing`), `TenantProvider` keyed by `identity.email`, `<Outlet />`, and `<ConnectionStatus />`.

## 7. Provider Hierarchy

```text
StrictMode
└── AppProviders (src/app/providers.tsx)
    ├── TooltipProvider
    └── AuthProvider (mounted once)
        └── RouterProvider (src/app/router.tsx)
            └── LegacyLinkBridge
                └── AuthLayout | PlatformLayout | TenantLayout (keyed TenantProvider)
                    └── Route View (<Outlet />)
```

## 8. Legacy Link Compatibility

`src/app/routes/LegacyLinkBridge.tsx` handles all existing backend-generated hash URLs on initial load and `hashchange`:

| Legacy Hash | Target Route |
|---|---|
| `#register` | `/register` |
| `#subscribe?token=...` | `/subscribe` (token captured in memory) |
| `#invite?uid=...&token=...` | `/invite` (proof captured by `resetLink.ts`) |
| `#reset?uid=...&token=...` | `/reset-password` (proof captured by `resetLink.ts`) |
| `#billing/return` | `/billing/return` |
| `#billing/cancel` | `/billing/cancel` |

## 9. Sensitive Link Handling

- `#subscribe?token=...` is captured in memory by `src/app/routes/paymentLink.ts` and immediately stripped from the URL using `history.replaceState`.
- `#invite?...` and `#reset?...` continue to be captured and stripped by the untouched `src/features/auth/resetLink.ts`.
- Zero tokens or proofs are stored in `localStorage` or `sessionStorage`, and none are logged.
- Payment return URLs never imply payment success — `CheckoutReturn` directs users to backend/email confirmation.

## 10. Tenant Isolation Considerations

- `TenantProvider` is keyed by `identity.email`, ensuring a full state reset when the authenticated user changes or logs out.
- `RolePanel` inside `WorkspaceCompaniesView` is keyed by `selected.id`, clearing role and master-data state immediately on company switch.

## 11. Files Created, Modified and Removed

### Created
- `src/app/App.tsx`
- `src/app/providers.tsx`
- `src/app/router.tsx`
- `src/app/routes/LegacyLinkBridge.tsx`
- `src/app/routes/paymentLink.ts`
- `src/app/routes/RouteViews.tsx`
- `src/app/routes/auth.routes.tsx`
- `src/app/routes/platform.routes.tsx`
- `src/app/routes/tenant.routes.tsx`
- `src/layouts/PlatformLayout.tsx`
- `src/layouts/TenantLayout.tsx`
- `src/shared/components/feedback/ConnectionStatus.tsx`
- `src/shared/components/feedback/PageLoader.tsx`
- `src/shared/components/feedback/NotFoundPage.tsx`
- `src/shared/components/feedback/UnauthorizedPage.tsx`
- `docs/PHASE_4_LAYOUTS_AND_ROUTING.md`

### Modified
- `src/main.tsx` (now imports `./app/App.tsx`)
- `src/layouts/AuthLayout.tsx` (now renders `<Outlet />` + `<ConnectionStatus />`)
- `src/features/auth/guards/ProtectedRoute.tsx` (integrated with React Router)
- `src/features/auth/guards/PermissionGuard.tsx` (added `redirectTo` support)

### Removed
- `src/features/auth/components/AuthFlow.tsx` (replaced by React Router routes & layouts; verified zero remaining references)
- `src/App.tsx` (replaced by `src/app/App.tsx`; verified zero remaining references)

### Untouched (Preserved)
- `src/features/auth/session.ts`
- `src/features/auth/resetLink.ts`
- `src/App.css`, `src/features/billing/ChoosePlan.css`
- `src/features/billing/ChoosePlan.tsx`, `src/pages/auth/RegistrationPage.tsx` (pre-existing uncommitted changes preserved)

## 12. Updated Folder Structure

```text
src/
├── app/
│   ├── App.tsx
│   ├── providers.tsx
│   ├── router.tsx
│   └── routes/
│       ├── auth.routes.tsx
│       ├── LegacyLinkBridge.tsx
│       ├── paymentLink.ts
│       ├── platform.routes.tsx
│       ├── RouteViews.tsx
│       └── tenant.routes.tsx
├── layouts/
│   ├── AuthLayout.tsx
│   ├── PlatformLayout.tsx
│   └── TenantLayout.tsx
└── shared/components/feedback/
    ├── ConnectionStatus.tsx
    ├── NotFoundPage.tsx
    ├── PageLoader.tsx
    └── UnauthorizedPage.tsx
```

## 13. Automated and Manual Test Results

| Command | Result |
|---|---|
| `npm run typecheck` | Passed (0 errors) |
| `npm run lint` | Passed (0 errors, 0 warnings) |
| `node --test tests/*.test.mjs` | Passed (27/27 contract tests) |
| `npm run build` | Passed (`dist/` built in 190ms) |

*Note:* Interactive browser smoke testing (clicking through routes, back/forward history, refresh, legacy hash redirects) was not executed in this CLI session.

## 14. Production SPA Fallback Requirements

Because `createBrowserRouter` uses browser history paths, the production reverse proxy (e.g., Nginx, Caddy, Cloudflare) must serve `index.html` for non-API, non-asset frontend routes:

```nginx
location /api/ { proxy_pass http://backend; }
location /health/ { proxy_pass http://backend; }
location / { try_files $uri $uri/ /index.html; }
```

## 15. Remaining Issues and Blockers

- Refreshing `/subscribe` after the hash token has been stripped from the URL shows the safe "Payment link required" message directing the user back to their registration email (by design, to avoid storing payment tokens in persistent storage).
- Legacy `App.css` and `ChoosePlan.css` remain in use until Phase 6.

## 16. Architectural Decisions

1. **`RouteViews.tsx` separation:** Keeps `router.tsx` and `*.routes.tsx` exporting only route objects so ESLint `react-refresh/only-export-components` stays strictly enforced as an error.
2. **In-memory `paymentLink.ts`:** Mirrors `resetLink.ts` so `#subscribe?token=...` tokens never appear in `location.search` or browser storage.
3. **Preserved `auth-layout` wrapper on `PlatformLayout` / `TenantLayout`:** Maintains visual compatibility with existing `src/App.css` rules (like `.auth-layout:has(.platform)`) until Phase 6 removes `App.css`.

## 17. Preparation Required for Phase 5

Phase 5 (Feature Separation) can now move `PlatformCompaniesView`, `PlatformPlansView`, `WorkspaceCompaniesView`, `WorkspaceApplicationsView`, and `WorkspaceSubscriptionView` out of `RouteViews.tsx` into dedicated feature pages (`features/platform/pages/`, `features/billing/pages/`, `features/tenants/pages/`), and fix the duplicate `<MasterPanel />` render in `src/features/roles/RolePanel.tsx`.
