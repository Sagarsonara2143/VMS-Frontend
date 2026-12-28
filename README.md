# VMS frontend

**Task 14 — Platform workspace and [Stripe sandbox](../VMS-Backend/docs/contracts/stripe.md).** Keep the full-width admin workspace separate from sign-in sizing. Use the dashboard navigation, selectable status cards, responsive company rows and inline review. Check phone and desktop widths, keyboard navigation, empty states and retries on every UI change. If the directory fails after a migration, verify runtime grants with `python manage.py check_tenant_setup`.

Local Django uses the existing restricted database account. After the documented schema and grants are in place, add only `STRIPE_SECRET_KEY` in the private backend environment for sandbox Checkout. The development server sets up the portal and polls Stripe. The browser return cannot confirm payment. Check the directory separately from basic API connectivity. Applications lists registrations, while My companies shows active memberships only. Verify settlement, renewals, cancellation and expiry with a sandbox account before rollout.

**Task 13 — [Plans and trial subscriptions](../VMS-Backend/docs/contracts/billing.md).** Local billing uses the plan tables and an explicit application permission. The portal and paid Checkout require a sandbox key. Open Plans and pricing to create immutable terms. Under Company applications, review a pending application and confirm one free trial. The clock starts at confirmation. Approval remains separate. Paid activation requires trusted payment evidence. Verify expiry, isolation, retries and permission denial before rollout. Live gateway verification, usage enforcement, renewals and invoice workflows remain pending.

**Task 12 — [Platform dashboard](../VMS-Backend/docs/contracts/onboarding.md).** Deploy both API changes before the frontend. Authorized providers land on Company applications after sign-in or session restoration. Search by name or code and select a status card to filter. Review application shows the nominated administrator and plan validation. My companies opens the separate membership directory. Verify provider and applicant visibility, permission revocation, pagination and billing-gated decisions. Live payment verification, invitation administration, audit history display and end-to-end browser testing remain pending.

**[Email delivery](../VMS-Backend/docs/local-mail.md).** Django supports Gmail delivery (`VMS_EMAIL_MODE=smtp`), a private interactive terminal preview without delivery (`console`) or a local catcher (`local`). After public verification, Django attempts a multipart receipt. Save the company code shown on screen. Existing applicants can search Company applications by code. New administrators wait for activation and an invitation. Keep all mail credentials on the backend. For Gmail, use only recipient addresses you control.

**Task 11 — [Verification email and resend](../VMS-Backend/docs/local-mail.md).** Verify shows expiry and resend timers from Django. Use Resend code without re-entering details. After a successful resend use the newest email for that application. Test the countdown, rate limits, failure recovery and one-use verification using a local mail catcher.

**Task 10 — [API responses and sessions](../VMS-Backend/docs/contracts/responses.md).** Update the frontend and backend together. The shared client validates success, message and data before passing payloads to features. Forms display server validation errors. Keep access tokens in memory for up to 15 minutes and discard the JSON refresh copy. The HttpOnly cookie rotates until seven days after login. Verify simultaneous expiry, denied refresh and logout.

**Task 9 — [Public registration](../VMS-Backend/docs/contracts/onboarding.md).** Choose [Register your company](http://localhost:5173/#register) on the sign-in page. Follow Company, Location, Contact and Verify. Previous step keeps your entries in this tab. Reloading clears the form. Both application forms suggest a supported company time zone for future reporting. Review the city dropdown and select a different location if needed. Submit synthetic company details, enter the code from the configured mailbox within ten minutes and confirm the pending state. Verify retries and expiry. Billing validation and provider approval precede access. Restart Vite if the old sign-in page remains cached.

**Task 8 — [Organization settings](../VMS-Backend/docs/contracts/masters.md).** Select a company with organization access to maintain branches, departments, designations, employee hosts and gates. Use Edit to deactivate a record. Restricted operators need a branch grant and the branch permission. The connection indicator confirms basic connectivity only. For directory HTTP 503 see [database setup](../VMS-Backend/docs/tenant-setup.md). Migrations have been prepared but remain unapplied. Browser verification, imports, gate QR and guard scheduling are pending.

**Task 7 — [Company onboarding](../VMS-Backend/docs/contracts/onboarding.md).** Open Company applications after signing in. Applicants register for themselves. Authorized providers can nominate an administrator, review submissions and suspend companies. Activation and reactivation wait for billing validation. New administrators receive a one-use setup link after activation. Live verification requires the reviewed schema, RLS, trusted billing evidence and working email delivery.

**Task 6 — [Tenant roles](../VMS-Backend/docs/contracts/roles.md).** Choose a company to load effective permissions. Company roles appears only with view access. Create custom roles and grant or revoke them for existing members with the corresponding permissions. Changing company clears role data. Role schema, RLS and live verification remain pending.

**Task 5 — Company selection.** After sign-in, choose an active company from the paginated [tenant directory](../VMS-Backend/docs/contracts/tenants.md). Switching clears the previous context and cancels pending selection. Reloading the list or signing out clears selection. PostgreSQL schema, RLS and real membership verification remain pending. Branch access is covered by Task 8.

**Task 4 — Recovery and MFA.** [Development contract](../VMS-Backend/docs/contracts/recovery.md). Use Forgot password for email recovery. First-time authenticator setup requires the backend dependencies, key and approved schema. Save single-use backup codes when shown. Verify with an authorized test inbox and synthetic account before rollout.

**Task 3 — Development sessions.** [Session contract](../VMS-Backend/docs/contracts/session.md). The page restores the session on load, signs in with email and password, displays the authenticated email and signs out. Keep Vite and Django on the same browser origin through the proxy. Run `node --test tests/*.test.mjs` for client contract tests. Live verification requires the approved backend schema. Production auth remains disabled.

**Task 2 — Identity and sign-in layout.** The responsive email and password form uses one global email per account. Tenant membership is separate. Task 3 connects the form to the development API. Check the connection independently below the form.

## Phase 1 connection check

With the existing development dependencies available, run `npm run dev`. Vite proxies `/health/` and `/api/` to `http://127.0.0.1:8000`. For a different loopback port, export `VMS_DEV_BACKEND` before starting Vite. Keep credentials out of browser settings. Deployed environments must route those paths through a same-origin reverse proxy.

The startup screen checks liveness then database readiness. Retry after a failure or check again after success. A successful probe does not establish a user session. See the [backend contract](../VMS-Backend/docs/contracts/health.md) and [Phase 1 plan](Project_docs/Phase1-Implementation-Plan.md).

Run `node --test tests/health.test.mjs` with Node 24+ for the isolated client checks. Run `npm run lint`, `npm run typecheck` and `npm run build` for project checks. Confirm the screen with Django offline, PostgreSQL unavailable and both available before closing Task 1.

## React and Vite tooling

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
