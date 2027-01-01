# Flow: sign-in and session

**Goal:** give the user a session and send them to the right area.

**Code:** `src/features/auth/`, `src/app/routes/RouteViews.tsx`

**Backend:** [sign-in flow](../../../VMS-Backend/docs/flows/sign-in-session.md), [session contract](../../../VMS-Backend/docs/contracts/session.md)

## Steps

1. On load, `AuthProvider` calls `profile()`. It refreshes from the HttpOnly cookie if there is one.
2. Without a session, guards redirect to `/login` and remember the requested path.
3. `signIn` returns a profile, or a challenge that moves the user to `/verify-mfa`.
4. First MFA enrollment shows recovery codes once. The user must acknowledge them before continuing.
5. The user goes to the remembered path if it is a safe internal path. Otherwise providers go to `/platform/companies` and everyone else to `/workspace`.
6. On a 401, `session.ts` refreshes once and retries once. If refresh is denied, all listeners clear their state and the user sees the expiry message.
7. `logout` clears the local session first, then tells the server.

## Failure cases

| Case | Result |
|---|---|
| Server or network unavailable on load | `unavailable` screen with retry, not a sign-out |
| Refresh returns another account | Session expires locally |
| Sign-out request fails | `logout_failed`, with a warning before the user leaves the device |
| Response arrives after sign-out | Discarded |

## Rules to preserve

- Tokens never leave memory.
- One refresh at a time across requests and tabs.
- Signing in never implies company access.

API notifications appear after the complete authenticated action resolves. A temporary 401 followed by successful refresh/retry does not show an error notification. Internal CSRF, refresh and profile checks remain silent.
