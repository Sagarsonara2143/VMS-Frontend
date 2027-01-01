# Module: auth

**Code:** `src/features/auth/`

## Purpose

Owns the browser session, sign-in, MFA, password recovery, route guards and the company registration screens. It does not decide company access.

## Main files

| File | Purpose |
|---|---|
| `session.ts` | Access token in memory, refresh rotation, `authenticatedGet`, `authenticatedPost`, sign-in, MFA, recovery, sign-out |
| `resetLink.ts` | Reads `#reset?` and `#invite?` proofs into memory and strips them from the URL |
| `context/AuthProvider.tsx`, `hooks/useAuth.ts` | Session state for React |
| `hooks/useLogin.ts` | Sign-in form logic |
| `guards/ProtectedRoute.tsx` | Requires a session. `requireProvider` admits only providers, and `tenantOnly` sends providers to the platform area |
| `navigation.ts` | Home page by account type, and the safe page to open after sign-in |
| `guards/PermissionGuard.tsx` | Shows content by provider flag or tenant permission |
| `pages/` | Login, MFA, recovery codes and recovery screens |
| `registration/` | Registration page, success screen and `useRegistration` |

## Session state

`useAuth().status` is one of `loading`, `authenticated`, `unauthenticated`, `mfa_required`, `recovery_codes`, `unavailable` or `logout_failed`. Handle each one when adding a guard or redirect.

`isProvider` comes from `can_manage_companies` and `canManageBilling` from `can_manage_billing`. Both are separate from tenant permissions.

## Endpoints

All are under `auth/`: `csrf/`, `login/`, `mfa/verify/`, `refresh/`, `me/`, `logout/`, `forgot-password/`, `reset-password/`, `accept-invitation/`. See the [session](../../../VMS-Backend/docs/contracts/session.md) and [recovery](../../../VMS-Backend/docs/contracts/recovery.md) contracts.

Registration screens call the API functions in `src/features/tenants/registration.ts`.

## Watch out for

- API notifications run outside the complete authenticated request, so recovered 401 attempts do not show an error toast. Refresh, profile and CSRF helper calls are silent. Generation checks, token handling and retry limits are unchanged.

- `session.ts` uses a `generation` counter. A response from an older generation is discarded, so a late reply cannot restore a signed-out session. Keep the checks after every `await`.
- All concurrent 401 responses share one refresh. A second refresh would replay the old token and revoke the session.
- `browserPost` takes the `vms-session` browser lock, so tabs do not rotate the token at the same time.
- A write is retried once, and only when the error code is `unauthorized`. Any other failure may have reached the server.
- After a refresh, the account is compared with the current one. Another tab may have signed in as someone else.
- `profile()` rejects a response without both provider flags, so the backend must always send them.
- An unconfirmed sign-out shows a retry screen instead of any signed-in page.

## Tests

`tests/session.test.mjs`, `tests/contract.test.mjs`, `tests/routing-security.test.mjs`, `tests/navigation.test.mjs`
