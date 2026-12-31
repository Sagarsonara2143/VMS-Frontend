# Phase 3 — Authentication Refactoring Report

## 1. Previous Authentication Architecture

Previously, `src/pages/auth/LoginPage.tsx` (253 lines) combined all of the following inside a single file:

- Hash-based routing (`#subscribe`, `#register`, `#billing/return`, `#billing/cancel`, `#invite`, `#reset`).
- Session restoration, expiry subscription, and offline/retry handling.
- Login form markup, password submission, and error mapping.
- MFA challenge verification and authenticator setup key display.
- Single-use recovery code display and acknowledgment.
- Platform administrator sidebar, header, navigation, and dashboard.
- Tenant workspace switcher, role panel, onboarding applications, and customer billing portal.

`src/pages/auth/RecoveryPage.tsx` handled password recovery and reset/invitation acceptance directly from `src/pages/auth/`.

## 2. Updated Authentication Architecture

Authentication responsibilities are now cleanly separated inside `src/features/auth/`:

- **State & Lifecycle:** `context/AuthContext.ts` + `context/AuthProvider.tsx`
- **Hooks:** `hooks/useAuth.ts` + `hooks/useLogin.ts`
- **Types:** `types/auth.types.ts`
- **Guards:** `guards/ProtectedRoute.tsx` + `guards/PermissionGuard.tsx`
- **UI Components:** `components/LoginForm.tsx`, `components/SessionUnavailable.tsx`, and temporary `components/AuthFlow.tsx`
- **Pages:** `pages/LoginPage.tsx`, `pages/VerifyMfaPage.tsx`, `pages/RecoveryCodesPage.tsx`, `pages/RecoveryPage.tsx`
- **Unchanged Contracts:** `session.ts` and `resetLink.ts`

## 3. Authentication Lifecycle

1. **Mount / Restore:** `AuthProvider` calls `profile()` once per `attempt` with a Strict-Mode-safe `active` cancellation flag. A `401` transitions cleanly to `unauthenticated`; other errors transition to `unavailable`.
2. **Session Expiry:** `AuthProvider` subscribes once to `onSessionExpired()` (with cleanup on unmount) and clears `identity`, `pendingChallenge`, `recoveryCodes`, and `logoutFailed`.
3. **Sign-In:** `LoginForm` delegates to `useLogin`, which prevents duplicate submissions, calls `AuthProvider.signIn()`, captures backend field errors via `useFormErrors`, and maps HTTP errors (`400`, `401`, `429`, `503`).
4. **MFA Challenge:** When `signIn()` returns a `Challenge`, `AuthProvider` stores it in memory and transitions `status` to `mfa_required`, rendering `VerifyMfaPage`.
5. **Recovery Codes:** When `verifyFactor()` returns backup codes, `AuthProvider` keeps them in memory and transitions `status` to `recovery_codes`, rendering `RecoveryCodesPage`. Acknowledging clears them and re-verifies the session.
6. **Sign-Out:** `AuthProvider.logout()` clears `identity`, `pendingChallenge`, and `recoveryCodes`, calls `signOut()`, and sets `logoutFailed` if confirmation fails so the user is prompted to retry.

## 4. File Responsibilities

| File | Responsibility |
|---|---|
| `src/features/auth/types/auth.types.ts` | `AuthProfile`, `LoginCredentials`, `AuthStatus`, `AuthContextValue` |
| `src/features/auth/context/AuthContext.ts` | Typed React context object |
| `src/features/auth/context/AuthProvider.tsx` | Centralized auth state, lifecycle, MFA, recovery codes, logout, expiry |
| `src/features/auth/hooks/useAuth.ts` | Controlled context access with provider check |
| `src/features/auth/hooks/useLogin.ts` | Login submission, duplicate submit guard, field/status error mapping |
| `src/features/auth/guards/ProtectedRoute.tsx` | Router-ready auth loading/unauthenticated/provider guard |
| `src/features/auth/guards/PermissionGuard.tsx` | Provider/billing/tenant permission guard using `features/roles/access.ts` |
| `src/features/auth/components/LoginForm.tsx` | Login form built with shadcn/ui (`Button`, `Input`, `Label`, `Checkbox`, `Alert`) & Tailwind v4 |
| `src/features/auth/components/SessionUnavailable.tsx` | Offline/unavailable session screen with retry button |
| `src/features/auth/components/AuthFlow.tsx` | Temporary Phase 3 compatibility controller for legacy hash routes, platform admin, and tenant workspace |
| `src/features/auth/pages/LoginPage.tsx` | Pure login page presentation only (zero billing/tenant/platform imports) |
| `src/features/auth/pages/VerifyMfaPage.tsx` | MFA verification form, optional setup key display, restart action |
| `src/features/auth/pages/RecoveryCodesPage.tsx` | One-time recovery codes list & acknowledgment |
| `src/features/auth/pages/RecoveryPage.tsx` | Forgot password, password reset, and invitation acceptance |
| `src/pages/auth/LoginPage.tsx` | Compatibility re-export of `features/auth/pages/LoginPage` |
| `src/pages/auth/RecoveryPage.tsx` | Compatibility re-export of `features/auth/pages/RecoveryPage` |

## 5. Files Created, Modified and Moved

### Created
- `src/features/auth/types/auth.types.ts`
- `src/features/auth/context/AuthContext.ts`
- `src/features/auth/context/AuthProvider.tsx`
- `src/features/auth/hooks/useAuth.ts`
- `src/features/auth/hooks/useLogin.ts`
- `src/features/auth/guards/ProtectedRoute.tsx`
- `src/features/auth/guards/PermissionGuard.tsx`
- `src/features/auth/components/LoginForm.tsx`
- `src/features/auth/components/SessionUnavailable.tsx`
- `src/features/auth/components/AuthFlow.tsx`
- `src/features/auth/pages/LoginPage.tsx`
- `src/features/auth/pages/VerifyMfaPage.tsx`
- `src/features/auth/pages/RecoveryCodesPage.tsx`
- `src/features/auth/pages/RecoveryPage.tsx`
- `docs/PHASE_3_AUTHENTICATION_REFACTORING.md`

### Modified
- `src/App.tsx` (wraps `<AuthFlow />` inside `<AuthProvider>`)
- `src/pages/auth/LoginPage.tsx` (replaced monolith with thin re-export)
- `src/pages/auth/RecoveryPage.tsx` (replaced with thin re-export)

### Untouched (Preserved)
- `src/features/auth/session.ts`
- `src/features/auth/resetLink.ts`
- `src/features/billing/ChoosePlan.tsx` & `ChoosePlan.css` (pre-existing uncommitted changes preserved)
- `src/pages/auth/RegistrationPage.tsx` (pre-existing uncommitted changes preserved)

## 6. Updated Folder Structure

```text
src/features/auth/
├── components/
│   ├── AuthFlow.tsx
│   ├── LoginForm.tsx
│   └── SessionUnavailable.tsx
├── context/
│   ├── AuthContext.ts
│   └── AuthProvider.tsx
├── guards/
│   ├── PermissionGuard.tsx
│   └── ProtectedRoute.tsx
├── hooks/
│   ├── useAuth.ts
│   └── useLogin.ts
├── pages/
│   ├── LoginPage.tsx
│   ├── RecoveryCodesPage.tsx
│   ├── RecoveryPage.tsx
│   └── VerifyMfaPage.tsx
├── types/
│   └── auth.types.ts
├── resetLink.ts
└── session.ts
```

## 7. AuthProvider State and Actions

- **State:** `identity`, `status` (`AuthStatus`), `isAuthenticated`, `isProvider`, `canManageBilling`, `isLoading`, `isBusy`, `offline`, `logoutFailed`, `pendingChallenge`, `recoveryCodes`, `message`
- **Actions:** `setMessage`, `clearMessage`, `signIn`, `verifyMfa`, `cancelChallenge`, `acknowledgeRecoveryCodes`, `retrySession`, `logout`

## 8. Authentication and Permission Guards

- **`ProtectedRoute`:** Handles `isLoading`, unauthenticated users, and optional `requireProvider` checks without requiring a React Router context yet.
- **`PermissionGuard`:** Evaluates `isAuthenticated`, `requireProvider`, `requireBilling`, and tenant-scoped `Permission` grants using `can()` from `@/features/roles/access`.
- Frontend guards control UI visibility only; backend authorization remains authoritative.

## 9. Security Considerations

- `session.ts` is completely untouched (CSRF, refresh rotation, cross-tab account guard, single-retry limit, and `navigator.locks` preserved).
- MFA `setup_key`, `challenge`, and `recoveryCodes` remain strictly in memory — zero `localStorage` or `sessionStorage` usage and zero URL/log exposure.
- Password reset and invitation proof handling remains in `resetLink.ts` (stripped immediately from `location.hash` via `history.replaceState`).
- Duplicate form submissions are blocked by both `actionRef` in `AuthProvider` and `submittingRef` in `useLogin` / `VerifyMfaPage`.

## 10. Legacy Navigation Compatibility

`AuthFlow.tsx` temporarily hosts all non-login flows outside `LoginPage.tsx`:
- `#billing/return` and `#billing/cancel` → `CheckoutReturn`
- `#subscribe?token=...` → `ChoosePlan`
- `#register` → `RegistrationPage`
- `#invite?...` and `#reset?...` → `RecoveryPage`
- Provider admin view → `PlansPanel` / `CompanyApplications`
- Tenant workspace view → `TenantProvider` / `CompanyPicker` / `RolePanel` / `CustomerPortal`

## 11. Automated and Manual Test Results

| Check | Result |
|---|---|
| `npm run typecheck` | Passed (0 errors) |
| `npm run lint` | Passed (0 errors, 0 warnings) |
| `node --test tests/*.test.mjs` | Passed (27/27 contract tests) |
| `npm run build` | Passed (`dist/` built in 190ms) |

**Automated contract test coverage verified:**
- Session restore, expiry, login, revocation, MFA challenge preceding session issuance, and CSRF-protected recovery (`tests/session.test.mjs`).
- Invitation proof, public registration, billing checkout, tenant selection, role delegation, and error envelope contracts.

**Not executed in this CLI session (requires live backend / interactive browser):**
- Interactive browser checks for successful/invalid login UI, MFA enrolment & code entry UI, recovery code acknowledgment UI, logout failure banner, password recovery email flow, responsive visual QA, and platform/tenant navigation clicks.

## 12. Remaining Issues and Blockers

- `AuthFlow.tsx` is a temporary bridge until Phase 4 replaces hash-based conditional rendering with centralized React Router nested routes and role-based layouts.
- Legacy `src/App.css` and `src/features/billing/ChoosePlan.css` are still in use for non-auth screens until Phase 6.

## 13. Architectural Decisions

1. **Temporary `AuthFlow.tsx` bridge:** Keeps `LoginPage.tsx` strictly presentation-only while preserving every legacy hash link and workspace flow without prematurely starting Phase 4 routing.
2. **Thin re-exports in `src/pages/auth/`:** Preserves backwards compatibility for any external imports of `@/pages/auth/LoginPage` or `@/pages/auth/RecoveryPage`.
3. **Router-agnostic guards:** `ProtectedRoute` and `PermissionGuard` use fallback props now so they compile cleanly without a mounted Router context and plug directly into React Router in Phase 4.

## 14. Dependencies and Preparation Required for Phase 4

- `react-router-dom` `^7.18.8` is already installed.
- Phase 4 will create `src/app/router.tsx`, `src/app/providers.tsx` (mounting `AuthProvider` + `TooltipProvider`), `PlatformLayout`, `TenantLayout`, update `AuthLayout` to use `<Outlet />`, add legacy hash-link redirects, and remove `AuthFlow.tsx`.
