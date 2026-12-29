# VMS Frontend

Visitor Management System (VMS) multi-tenant SaaS frontend built with React, TypeScript, Vite, Tailwind CSS v4, shadcn/ui, and React Router DOM.

## Technology Stack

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

- [Frontend Development Guidelines](docs/FRONTEND_DEVELOPMENT_GUIDELINES.md)
- [Consolidated Refactoring Report](docs/FRONTEND_REFACTORING_REPORT.md)
- Phase reports: `docs/PHASE_2_FRONTEND_FOUNDATION.md` through `docs/PHASE_7_CODE_CLEANUP.md`
