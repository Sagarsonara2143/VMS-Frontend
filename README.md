# VMS Frontend

**Step 7 progress — [Employee CSV import](../VMS-Backend/docs/contracts/employee-import.md).** Employees and hosts now has a shared Import CSV dialog and downloadable UTF-8 template. The shared file/attachment uploader supports drag-and-drop, selected-file details, replace/remove controls and inline errors. Result screens now provide an enabled corrected-file action and directory setup links; uppercase employment statuses are accepted. CSV parsing accepts common header labels and comma, semicolon or tab separators. Up to 100 rows and 256 KiB are accepted; valid rows are created and row errors are shown. Duplicate codes, including repeats within the file, are rejected without overwriting records. Tenant/branch permissions, plan limits and audit writes reuse employee maintenance. 71 database-free backend tests, 20 temporary PostgreSQL checks and 77 frontend tests passed; type-check, lint and build passed. No migrations or packages were added. Browser import acceptance, direct XLSX import, visitor masters, gate QR and guard assignments remain pending.

**Current local foundation verification — [results and commands](../VMS-Backend/docs/foundation-verification.md).** Django checks passed; all recorded migrations are applied and there are no planned migration operations. The restricted runtime role passed directory setup and role/organization/gate RLS metadata checks. 71 database-free backend tests, 20 synthetic PostgreSQL checks and 77 frontend tests passed; frontend type-check, lint and build also passed. Temporary fixtures verified authentication and two-company/branch boundaries without changing application records. Browser acceptance, full deployed-policy verification and pilot approval remain pending. Earlier task notes below describe historical implementation status; migration-pending statements do not describe this verified local database. Next: numbered step 7 organization/gate completion, then step 8 visitor registration.


Visitor Management System (VMS) multi-tenant SaaS frontend built with React, TypeScript, Vite, Tailwind CSS v4, shadcn/ui, and React Router DOM.
**Task 17.1 — Onboarding and checkout corrections.** Invitations and registration share company validation. Provider invitations are audited and limited to 20 requests per hour per administrator and one per recipient per minute. Registration uses a six-digit code valid for ten minutes with five incorrect guesses per issue. A completed resend replaces the old code. Checkout resumes on the reserved plan and cycle. Switching cycles allows comparison only while reserved. Local billing automation now lives under `scripts/database/` in the backend.

**Task 17 — Company workspace.** The company workspace uses a desktop sidebar and a mobile drawer with account controls in the footer. The header shows breadcrumbs and API status. Directory and role links follow server permissions. Company applications and Billing retain their own routes. A single active membership opens automatically after server verification. Company administrators see active organization counts, purchased limits, paid or grace dates and Stripe portal access. Branch users see scoped records. Organization and role tools have separate navigation. Platform management remains separate. Deploy the read-only `GET /api/v1/tenants/{tenant_id}/dashboard/` endpoint before the frontend. No schema or package changes are required.

**Task 16 — Sandbox verification.** Reviewed the four billing column grants and published two existing monthly offers. The registration check detected a duplicate company code. The existing pending application resumed by email. Cancelling Stripe Checkout left the company pending and retrying reused the session. A signed replay test with mocked persistence confirmed a single activation call. Stripe confirmed the USD 30 monthly sandbox invoice. Three events produced one activation, one membership and one client administrator grant. Email setup and first sign-in succeeded. The return page directs the user to their inbox and sign-in. It does not report real-time settlement. A new registration using a previously unused inbox and annual billing remain unverified.

**Company code validation.** Deploy the reviewed `tenant_app.0005_registration_code_lookup` policies before the API and React update. Run `python manage.py check_tenant_setup` under the restricted runtime role. Registration checks the company code on the first step and again before sending mail. A duplicate highlights Company code and preserves the draft. Choose Resume payment to request a replacement link for a pending application. Test concurrent submissions, case variants, stale responses and the mobile error state.

**Task 15 — Paid self-service onboarding.** Register while signed out, verify the administrator email and choose a published monthly or annual plan. The private email link resumes pending payment for seven days. A verified [Stripe subscription](../VMS-Backend/docs/contracts/stripe.md) provisions the company and its administrator automatically. The email setup link lets the administrator set a password once within 30 minutes. Each customer email belongs to one company. Platform super admins use Companies and Plans and pricing without a personal company. No free trials or manual approval.

## Technology Stack

Platform **Plans and pricing** uses compact administrator cards with a limits
table, inline modules and management actions in the footer. The billing toggle
shares a toolbar with Export CSV and Create Plan. `PlansPanel` opts into the admin
presentation; `/subscribe` retains its existing plan cards and checkout layout.

- **Framework:** React `19.3.1`, TypeScript `~6.0.3` (`strict: true`)
- **Build tool:** Vite `8.4.5`
- **Routing:** React Router DOM `7.18.8`
- **Styling:** Tailwind CSS `4.3.5` (`@tailwindcss/vite`), Geist Variable font
- **UI primitives:** shadcn/ui `4.24.1` (`radix-nova` preset), Radix UI, Lucide React icons
- **Linting:** ESLint `10.17.0` (`eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`)
- **Testing:** Node built-in test runner (`node --test tests/*.test.mjs`)

## Prerequisites

- Node.js `24+` (required for native TypeScript stripping in `node --test`)
- npm (compatible with lockfile v3)
- Running VMS backend (defaults to `http://127.0.0.1:8000`)

## Installation & Environment Setup

```bash
npm install
cp .env.example .env.local # optional, only if overriding VMS_DEV_BACKEND
```

Vite proxies `/health/` and `/api/` to `VMS_DEV_BACKEND` (default `http://127.0.0.1:8000`). Never store credentials, tokens, or private keys in frontend environment variables.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start local Vite dev server with API proxy |
| `npm run typecheck` | Run TypeScript type checking (`tsc -b`) |
| `npm run lint` | Run ESLint across the repository |
| `npm test` | Run contract tests (`node --test tests/*.test.mjs`) |
| `npm run build` | Type-check and build production bundle to `dist/` |
| `npm run check` | Run `typecheck`, `lint`, `test`, and `build` |
| `npm run preview` | Preview the production build locally |

## Folder Structure

```text
src/
├── app/
│   ├── App.tsx
│   ├── providers.tsx
│   ├── router.tsx
│   └── routes/          # auth, platform, tenant routes, LegacyLinkBridge, paymentLink, RouteViews
├── config/
│   └── env.config.ts
├── features/
│   ├── auth/            # AuthProvider, hooks, guards, pages, components, session.ts, resetLink.ts
│   ├── billing/         # Plan catalog, ChoosePlan, CheckoutReturn, CustomerPortal, pages
│   ├── masters/         # Organization settings (branches, departments, designations, employees, gates)
│   ├── platform/        # Provider company management page
│   ├── roles/           # Tenant-scoped roles & permissions
│   └── tenants/         # TenantProvider, picker, applications, registration hook/stepper/pages
├── layouts/             # AuthLayout, PlatformLayout, TenantLayout
├── shared/
│   ├── components/
│   │   ├── data-display/ # StatusBadge
│   │   ├── feedback/     # ConnectionStatus, PageLoader, NotFoundPage, UnauthorizedPage
│   │   ├── forms/        # TextField, useFormErrors
│   │   └── ui/           # shadcn/ui primitives (14 components)
│   ├── services/api/     # Centralized fetch client, error normalization, health check
│   └── utils/cn.ts       # Class-name helper
├── styles/tokens.css     # Brand & semantic CSS variables (--vms-*)
├── index.css             # Tailwind v4 imports & @theme inline mappings
└── main.tsx
```

## Architecture Highlights

- **Routing:** Single `createBrowserRouter` instance in `src/app/router.tsx`. `LegacyLinkBridge` captures backend-generated hash links (`#register`, `#subscribe?token=...`, `#invite?...`, `#reset?...`, `#billing/return`, `#billing/cancel`) into memory and strips sensitive tokens from the URL immediately.
- **Authentication:** Centralized `AuthProvider` manages session restoration, login, MFA challenges, recovery codes, expiry subscriptions, and logout. Access tokens stay strictly in memory; refresh cookies remain HttpOnly same-origin.
- **Multi-tenant isolation:** `TenantProvider` is keyed by authenticated `identity.email`; `RolePanel` is keyed by `selected.id`. Switching companies or signing out clears previous tenant state.
- **UI & Styling:** Tailwind CSS v4 with centralized semantic tokens (`bg-primary`, `text-foreground`, `text-muted-foreground`, `bg-card`, `border-border`, `bg-success-bg`, `bg-warning-bg`, etc.). Add new shadcn primitives with:

```bash
npx shadcn@4.24.1 add <component>
```

Generated components are placed in `src/shared/components/ui/`.

## Production SPA Fallback

Because the app uses browser history routing, configure your reverse proxy to serve `index.html` for non-API, non-asset paths:

```nginx
location /api/ { proxy_pass http://backend; }
location /health/ { proxy_pass http://backend; }
location / { try_files $uri $uri/ /index.html; }
```

## Documentation

- [Frontend cleanup and responsive audit](docs/FRONTEND_CLEANUP_AUDIT.md): removed dead modules, consolidated shared UI and verified mobile/tablet viewports.

Login routes platform company managers to `/platform/companies` and client accounts to `/workspace`, using the explicit permission flags from `/auth/me/`. Saved destinations are accepted only within the account's portal. Platform admins visiting `/workspace` are redirected to the platform portal. The client company picker remains available for membership selection; platform admins do not need tenant memberships. Missing or malformed profile permission flags fail session validation instead of silently selecting the client portal.

- [Frontend Development Guidelines](docs/FRONTEND_DEVELOPMENT_GUIDELINES.md)
- [Consolidated Refactoring Report](docs/FRONTEND_REFACTORING_REPORT.md)
- Phase reports: `docs/PHASE_2_FRONTEND_FOUNDATION.md` through `docs/PHASE_7_CODE_CLEANUP.md`
