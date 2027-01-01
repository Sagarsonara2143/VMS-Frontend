# Module: app shell and shared code

**Code:** `src/app/`, `src/layouts/`, `src/config/`, `src/shared/`, `src/styles/`

## Routes

| Path | Screen | Layout | Access |
|---|---|---|---|
| `/` | Redirect by session state | — | Public |
| `/login`, `/forgot-password`, `/reset-password`, `/invite` | Sign-in and recovery | `AuthLayout` | Public |
| `/verify-mfa`, `/recovery-codes` | MFA steps | `AuthLayout` | Matching session state |
| `/register` | Company registration | `OnboardingLayout` | Public |
| `/subscribe` | Plan selection | `PlanSelectionLayout` | Payment link |
| `/billing/return`, `/billing/cancel` | Checkout result | `AuthLayout` | Public |
| `/platform/companies`, `/platform/companies/:companyId` | Company directory and details | `PlatformLayout` | Provider |
| `/platform/plans` | Plans and pricing | `PlatformLayout` | Provider with billing |
| `/workspace` | Company workspace | `TenantLayout` | Signed in, not a provider |
| `/workspace/applications`, `/workspace/subscription` | Applications and billing | `TenantLayout` | Signed in, not a provider |
| `/unauthorized`, `*` | Access denied and not found | `AuthLayout` | Public |

Route files are in `src/app/routes/`. Keep components out of them.

## Page loading

- Pages outside sign-in use the route's `lazy` property, so each downloads when it is first opened. Put guards on a parent route with `element`, never on the lazy route.
- Sign-in, MFA, recovery and checkout return screens stay in the main script. A failed download there could lose one-time recovery codes or a reset link.
- A wrapper for a lazy page gets its own file, such as `RegisterRoute.tsx`. Wrappers for the main script are in `RouteViews.tsx`.
- `RootRoute` shows a loading bar while the next page downloads. The current page stays visible.
- `RouteErrorPage` appears when a page fails to download or render. After a new release, an open tab may need this reload.
- Lazy guards do not protect code. Anyone can download the scripts, so the backend must enforce access.

## Email links

The backend sends hash links: `#register`, `#subscribe?token=`, `#invite?`, `#reset?`, `#billing/return` and `#billing/cancel`. `LegacyLinkBridge` captures any secret in memory, removes it from the URL and redirects. Do not change these names without a backend change.

## API client

`src/shared/services/api/client.ts`

| Function | Use |
|---|---|
| `requestJson`, `getJson` | Public read with timeout, cancellation and envelope validation |
| `browserPost` | Public POST. Gets a CSRF token first and takes the session lock |
| `isEmptyData` | Validator for actions that return an empty object |

A request can set its own deadline with `timeoutMs`. Employee import uses 60 seconds.

Signed-in requests use `authenticatedGet` and `authenticatedPost` from [auth](auth.md).

`ApiError` holds `status`, `code`, `errors`, `requestId` and `retryAfter`. Status `0` is a network failure, `408` a timeout and `502` an invalid payload. Use `validationMessage` or `useFormErrors` for field errors.

## API notifications

`shared/services/api/notifications.ts` provides the common `react-hot-toast` policy. `ApiToaster` is mounted once in App, styled with semantic tokens, announced politely and includes a keyboard-accessible dismiss button.

- Validated POST/PATCH actions show a success toast; GET successes stay quiet to avoid popup noise during page loading.
- Actionable GET/write failures show a safe error. Identical error messages reuse a toast ID across endpoints. Raw exception text, request bodies, tokens and URLs are never displayed.
- Authenticated notifications wrap the complete session request, so a recovered 401 is silent and the final action notifies once. Cancellation is silent; the existing one-retry rule is unchanged.
- CSRF preparation, session refresh/profile checks, health polling and successful billing-offer reads stay quiet. A failed public POST preparation is reported against its action.
- Employee import uses actual created/rejected counts: full success, partial information, or zero-created warning. Checkout readiness never claims payment is confirmed.
- `requestJson` supports `notification: false` for composed/internal requests. It is removed before fetch; callers retain the original errors for field/page feedback.

## Configuration

- `src/config/env.config.ts`: API base path and timeout.
- `src/config/navigation/`: sidebar items for each shell.
- `VMS_DEV_BACKEND`: dev proxy target, read by `vite.config.ts`. It must be a local origin.

## Styling

Tokens are in `src/styles/tokens.css` and mapped to Tailwind in `src/index.css`. Components are described in the [UI kit](../guides/ui-kit.md).

## Watch out for

- The only browser storage in use is the sidebar state in `WorkspaceShell`. ESLint blocks it elsewhere.
- Adding a page means updating the route file, `breadcrumbs.ts`, the navigation config and the table above.
- Production hosting must serve `index.html` for unknown paths. See the [README](../../README.md#production-hosting).

## Tests

`tests/lazy-routes.test.mjs`, `tests/routing-security.test.mjs`, `tests/data-display.test.mjs`, `tests/contract.test.mjs`, `tests/health.test.mjs`
