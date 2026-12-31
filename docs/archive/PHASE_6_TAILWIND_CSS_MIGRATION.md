# Phase 6 — Tailwind CSS Migration & UI Standardization Report

## 1. Previous Styling Architecture

After Phase 5, the application loaded both Tailwind CSS v4 (`src/index.css`) and two large legacy custom stylesheets:
- `src/App.css` (291 lines) — containing layout overrides via `:has(.platform)`, form/field styles, button variants, platform sidebar, status cards, application list, registration stepper, and billing panels.
- `src/features/billing/ChoosePlan.css` (48 lines) — containing offer-sheet cards, radio states, plan tools, and the `justVerified` empty-plans status message styles.

## 2. Identified Styling Issues

- Structural `:has(.platform)` CSS overrides coupling `PlatformLayout` to `AuthLayout`.
- Duplicate button, input, label, alert, and error styles across custom CSS and Tailwind utilities.
- Inline active-link `style` props in `PlatformLayout`.
- Legacy icon component (`src/shared/components/Icon.tsx`) mixed with `lucide-react`.
- Unused template assets (`src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg`, `public/icons.svg`).

## 3. Updated Styling Architecture

- **100% Tailwind CSS v4** utilities across all layouts, pages, and feature components.
- **`src/index.css`** imports `tokens.css`, `tailwindcss`, `tw-animate-css`, `shadcn/tailwind.css`, and `@fontsource-variable/geist`, maps `--vms-*` tokens through `@theme inline`, and scopes minimal base resets inside `@layer base`.
- **Zero legacy page-specific CSS files** remain (`App.css` and `ChoosePlan.css` deleted after verifying zero references).

## 4. Centralized Design Tokens

Defined in `src/styles/tokens.css` and mapped in `src/index.css`:
- VMS brand palette (`--deep`, `--forest`, `--accent`, `--mint`, `--wash`, `--line`, `--focus`, `--alert`, `--alert-bg`, `--radius`).
- Semantic `--vms-*` tokens mapped to Tailwind utilities: `bg-background`, `text-foreground`, `bg-card`, `bg-primary`, `text-primary-foreground`, `bg-secondary`, `bg-muted`, `text-muted-foreground`, `bg-accent`, `text-destructive`, `border-border`, `bg-success-bg`, `text-success`, `bg-warning-bg`, `text-warning`, `bg-info-bg`, `text-info`, and sidebar tokens.

## 5. Typography and Spacing Standards

- Geist Variable (`@fontsource-variable/geist`) applied globally via `--font-sans` and `--font-heading`.
- Consistent heading scale (`text-3xl font-semibold tracking-tight` for auth/card pages; `text-[clamp(1.8rem,2.5vw,2.55rem)] font-semibold tracking-[-0.045em]` for platform workspace pages).
- Standardized form field heights (`h-12` primary inputs/selects/buttons, `h-11` secondary/compact controls), `gap-2` label-to-input spacing, and `rounded-lg` / `rounded-xl` / `rounded-2xl` surface radii.

## 6. Shared UI Components

- Reused installed shadcn/ui primitives: `Button`, `Input`, `Label`, `Checkbox`, `Alert`, `AlertDescription`.
- Migrated `TextField.tsx` to wrap shadcn `Input` + `Label` + Lucide `Mail` / `Lock` / `Eye` / `EyeOff` icons.
- Created `src/shared/components/data-display/StatusBadge.tsx` for consistent, accessible status pills (`pending`, `active`, `suspended`, `closed`) with dot indicator and readable text.
- Migrated `ConnectionStatus.tsx` to Tailwind v4 + Lucide `RefreshCw` (with subtle spin state while checking).

## 7. Component Usage Guidelines

- Compose conditional Tailwind classes with `cn()` from `@/shared/utils/cn`.
- Prefer semantic tokens (`bg-primary`, `text-muted-foreground`, `border-border`, `bg-card`, `bg-success-bg`, `bg-warning-bg`) over raw colors.
- Always render readable text alongside status colors.
- Use `lucide-react` icons for all new UI controls.

## 8. Screen-by-Screen Migration Summary

| Screen / Component | Status | Notes |
|---|---|---|
| `AuthLayout.tsx` | Migrated | Responsive split-screen brand panel with mobile arrival artwork |
| `PlatformLayout.tsx` | Migrated | Standalone grid + sticky sidebar, `NavLink` active states (removed inline styles & `:has()`) |
| `TenantLayout.tsx` | Migrated | Clean workspace shell, `NavLink` pills, keyed `TenantProvider` |
| `ConnectionStatus.tsx` | Migrated | Tailwind utilities + Lucide `RefreshCw` |
| `TextField.tsx` | Migrated | shadcn `Input` / `Label` + Lucide icons |
| `ChoosePlan.tsx` | Migrated | Preserved `justVerified` status-card UX; `ChoosePlan.css` removed |
| `Billing.tsx` | Migrated | `PlansPanel`, `SubscriptionPanel`, `Catalog` migrated to Tailwind v4 + shadcn `Button` |
| `CustomerPortal.tsx` | Migrated | Tailwind utilities + semantic tokens |
| `CompanyApplications.tsx` | Migrated | Status cards, search bar, responsive table rows, `StatusBadge`, review panel |
| `CompanyPicker.tsx` | Migrated | Card shell, empty state with Lucide `Building2`, select field |
| `CompanyFields.tsx` | Migrated | Responsive 2-column grid layout without `:has()` selector hacks |
| `CompanyTimeZone.tsx` | Migrated | Standardized select + error/retry styling |
| `RegistrationPage.tsx` | Migrated | Stepper progress bar, responsive grid, preserved `justVerified` edit |
| `RolePanel.tsx` | Migrated | Preserved single `MasterPanel` fix; Tailwind cards, forms, buttons |
| `MasterPanel.tsx` | Migrated | Standardized lookup, editor, records list, branch access details |
| `CompaniesPage.tsx` / `PlansPage.tsx` | Migrated | Explicit heading and subtitle typography |

## 9. Responsive Design Verification

Responsive breakpoints (`max-sm`, `sm`, `md`, `lg`) are applied consistently across:
- Auth split-screen collapses to a compact top banner below `md` (`768px`).
- Platform sidebar collapses to a top bar below `lg` (`1024px`).
- Status filter cards switch from 2 columns on mobile (with full-width "All applications") to 3 columns on `sm` and 5 columns on `lg`.
- Company applications rows collapse cleanly to 2-column cards on mobile and full 5-column rows on `md+`.
- Registration form switches from 1 column on mobile to 2 columns on `sm+`.
- Plan offer cards stack price cleanly on mobile and align right on `sm+`.

## 10. Accessibility Verification

- All form controls keep explicit `<label htmlFor>` / wrapping `<Label>` associations.
- Error states preserve `aria-invalid`, `aria-describedby`, and `role="alert"`.
- Loading/feedback states preserve `role="status"` and `aria-live="polite"`.
- Icon-only buttons keep explicit `aria-label` attributes (`Show password`/`Hide password`, `Check connection again`, `Refresh applications`).
- Status pills always render text labels alongside color indicators.

## 11. CSS Files Retained and Removed

- **Retained:** `src/index.css`, `src/styles/tokens.css`
- **Removed:** `src/App.css`, `src/features/billing/ChoosePlan.css` (zero remaining references verified via `grep`)

## 12. Assets Removed and Reference Verification

Verified zero references across `src/`, `index.html`, and `tests/`, then removed:
- `src/assets/hero.png`
- `src/assets/react.svg`
- `src/assets/vite.svg`
- `public/icons.svg`
- Empty `src/assets/` directory

Retained active public assets: `public/arrival.svg`, `public/vms.svg`, `public/favicon.svg`.

## 13. Files Created and Modified

### Created
- `src/shared/components/data-display/StatusBadge.tsx`
- `docs/PHASE_6_TAILWIND_CSS_MIGRATION.md`

### Modified
- `src/app/App.tsx` (removed `import '@/App.css'`)
- `src/styles/tokens.css` (updated header comment)
- `src/layouts/AuthLayout.tsx`, `src/layouts/PlatformLayout.tsx`, `src/layouts/TenantLayout.tsx`
- `src/shared/components/feedback/ConnectionStatus.tsx`
- `src/shared/components/forms/TextField.tsx`
- `src/features/billing/ChoosePlan.tsx`, `src/features/billing/Billing.tsx`, `src/features/billing/CustomerPortal.tsx`, `src/features/billing/pages/PlansPage.tsx`
- `src/features/platform/pages/CompaniesPage.tsx`
- `src/features/tenants/CompanyApplications.tsx`, `src/features/tenants/CompanyPicker.tsx`, `src/features/tenants/CompanyFields.tsx`, `src/features/tenants/CompanyTimeZone.tsx`
- `src/pages/auth/RegistrationPage.tsx`
- `src/features/roles/RolePanel.tsx`
- `src/features/masters/MasterPanel.tsx`

### Deleted
- `src/App.css`, `src/features/billing/ChoosePlan.css`
- `src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg`, `public/icons.svg`

## 14. Preserved Uncommitted Changes

- `src/features/billing/ChoosePlan.tsx`: `justVerified` / empty-plans status-card UX preserved exactly in Tailwind v4.
- `src/pages/auth/RegistrationPage.tsx`: `justVerified` prop passed to `<ChoosePlan />` preserved exactly.
- `src/features/auth/session.ts` and `src/features/auth/resetLink.ts`: completely untouched.

## 15. Automated Test Results

| Command | Result |
|---|---|
| `npm run typecheck` | Passed (0 errors) |
| `npm run lint` | Passed (0 errors, 0 warnings) |
| `node --test tests/*.test.mjs` | Passed (27/27 contract tests) |
| `npm run build` | Passed (`dist/` built in 204ms; CSS `74.54 kB`, gzip `14.62 kB`) |

## 16. Browser and Visual Test Results

Interactive browser smoke testing and screenshot comparisons were **not executed** in this CLI session (no headless browser or live backend attached). Visual acceptance is marked **pending manual QA**:
- [ ] Login, MFA, recovery codes, password recovery at `375px`, `768px`, `1440px`
- [ ] Platform sidebar, status cards, application review panel, plans catalog
- [ ] Tenant workspace, company picker, single `Organization settings` (`MasterPanel`), roles
- [ ] Registration 4-step flow and `ChoosePlan` (both populated and empty/`justVerified` states)
- [ ] Checkout return/cancel and Stripe customer portal link

## 17. Remaining Issues and Blockers

- `src/shared/components/Icon.tsx` is likely now unused since all migrated components use `lucide-react` — verify and remove in **Phase 7 — Code Cleanup**.
- Some legacy compatibility re-exports (`src/pages/auth/LoginPage.tsx`, `src/pages/auth/RecoveryPage.tsx`) can be audited in Phase 7.

## 18. Architectural and Design Decisions

1. **Zero `:has(.platform)` overrides:** Replaced layout-level CSS coupling with dedicated `PlatformLayout` and `TenantLayout` flex/grid shells.
2. **Kept brand hex values in arbitrary classes only where exact visual parity matters** (e.g., sidebar deep forest radial gradient, status card gradients), while migrating surfaces, borders, text, and buttons to semantic tokens.
3. **CSS bundle size reduced** from `78.87 kB` (Phase 5) to `74.54 kB` (`14.62 kB` gzipped) after removing `App.css` and `ChoosePlan.css`.

## 19. Preparation Required for Phase 7

Phase 7 (Code Cleanup) can inspect and remove unused files (such as `src/shared/components/Icon.tsx` if unreferenced), dead exports, unused compatibility shims, and perform final repository hygiene and documentation (`docs/FRONTEND_REFACTORING_REPORT.md`).
