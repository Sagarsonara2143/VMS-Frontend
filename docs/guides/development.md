# Development guide

How to add code to this repository. The rules behind it are in [ai_coding_rules.md](../../ai_coding_rules.md), and shared components are in the [UI kit](ui-kit.md).

## 1. Adding a New Feature

Place feature-specific code under `src/features/<feature-name>/`. Create subdirectories only when needed:

- `pages/` — Route-level screens (`*Page.tsx`).
- `components/` — Feature-specific UI components.
- `hooks/` — Stateful feature hooks (`use*.ts`).
- `services/` or API modules — Calls through `@/shared/services/api/client` or `authenticatedGet` / `authenticatedPost`.
- `types/` — Feature TypeScript types (`*.types.ts`).
- `context/` — Feature-scoped React context/provider when needed.

Do not create empty placeholder directories.

## 2. Adding Pages & Routes

1. Create `src/features/<feature>/pages/<Name>Page.tsx`.
2. Register the route in the appropriate module under `src/app/routes/` (`auth.routes.tsx`, `platform.routes.tsx`, or `tenant.routes.tsx`) with `lazy`. See [page loading](../modules/app-shell.md#page-loading).
3. Add its label to `src/app/routes/breadcrumbs.ts` and, if it belongs in a menu, to `src/config/navigation/`.
4. Keep route config files free of inline React components (keep `react-refresh/only-export-components` clean).
5. Wrap protected routes with `ProtectedRoute` and role/permission-restricted routes with `PermissionGuard`.
6. Use `postLoginDestination` in `src/features/auth/navigation.ts` for a page to open after sign-in. It accepts only safe internal paths for the account type.

## 3. Shared UI & shadcn/ui

- Check `src/shared/components/ui/` before creating a new primitive.
- Add missing primitives via `npx shadcn@4.24.1 add <component>` (generates into `src/shared/components/ui/`).
- Compose conditional classes with `cn()` from `@/shared/utils/cn`.
- Keep `src/shared/` independent of feature modules.

## 4. Styling with Tailwind CSS v4

- Use semantic tokens mapped in `src/index.css` (`bg-background`, `text-foreground`, `bg-card`, `border-border`, `bg-primary`, `text-primary-foreground`, `bg-muted`, `text-muted-foreground`, `bg-destructive`, `bg-success-bg`, `text-success`, `bg-warning-bg`, `text-warning`, `bg-info-bg`, `text-info`).
- Avoid hardcoded hex colors and unlayered global CSS resets.
- Use `lucide-react` icons consistently.
- Build mobile-first responsive layouts (`sm:`, `md:`, `lg:`).

## 5. API Services & Error Handling

- Route all HTTP requests through `src/shared/services/api/client.ts` (envelope validation) or `src/features/auth/session.ts` (`authenticatedGet`, `authenticatedPost`).
- Validate response payloads with strict TypeScript type guards.
- Map server validation errors using `useFormErrors` or `validationMessage`.
- Never silently swallow errors or retry non-idempotent mutations blindly.

## 6. Forms & Custom Hooks

- Extract complex form state, timers, and submission logic into `use<Feature>.ts` hooks.
- Guard async handlers against duplicate submissions (`busy` state + ref guard).
- Always clean up `AbortController`s and timers in `useEffect` cleanup functions.
- Always render explicit loading, empty, error, and success states.

## 7. Security & Multi-Tenant Isolation

- Never store JWTs, passwords, MFA setup keys, recovery codes, or payment/reset tokens in `localStorage` or `sessionStorage`.
- Key tenant-scoped providers and panels by active user/company identifiers so switching accounts or companies clears stale state.
- Treat frontend permission checks as UX only; backend authorization remains authoritative.

## 8. Accessibility

- Associate every input with an explicit `<Label htmlFor>` or wrapping label.
- Provide `aria-invalid`, `aria-describedby`, and `role="alert"` for errors.
- Use `role="status"` and `aria-live="polite"` for loading/async updates.
- Never rely on color alone to convey status (use `StatusBadge` with text labels).
- Label every icon-only button with `aria-label`.

## 9. Naming & Imports

- Components/Pages: `PascalCase.tsx` (`*Page.tsx` for route screens)
- Hooks: `useCamelCase.ts`
- Contexts/Providers: `PascalCaseContext.ts`, `PascalCaseProvider.tsx`
- Types/Constants: `*.types.ts`, `*.constants.ts`
- Route modules: `*.routes.tsx`
- shadcn/ui files: lowercase kebab-case
- Use `@/` alias for cross-feature and shared imports; relative imports within the same feature.

## 10. Testing & Definition of Done

Follow the [testing guide](../testing/README.md) and the [change checklist](../templates/change-update-checklist.md).
