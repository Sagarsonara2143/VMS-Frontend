# Phase 2 — Frontend Foundation & shadcn/ui Configuration Report

## 1. Root Cause of the Configuration Error

- **JSON validity:** `components.json` was already valid JSON with a supported schema (`https://ui.shadcn.com/schema.json`) and `radix-nova` preset.
- **Root cause:** The Vite solution-style root `tsconfig.json` contained `"files": []` and project `"references"`, with **no** `compilerOptions.paths`. Because the `shadcn@4.24.1` CLI reads path aliases from the root `tsconfig.json` (and does not follow `references` into `tsconfig.app.json`), it could not resolve `@/*` to `./src/*`.
- **Theme token conflict discovered during audit:** When `shadcn` initialized `src/index.css`, it appended generic neutral `:root` variables (`--muted`, `--accent`, `--ring`, `--radius`) **after** `@import './styles/tokens.css'`. That clobbered the legacy VMS green/forest variables used by `src/App.css` and `src/features/billing/ChoosePlan.css` (for example turning `--accent` from `#106654` to neutral gray).

## 2. Root Cause of the Incorrect Physical `@/` Directory

Without `compilerOptions.paths` in the root `tsconfig.json`, `npx shadcn@4.24.1 info` resolved aliases to literal filesystem paths:

```text
utils      → <repo>/@/shared/utils/cn
components → <repo>/@/shared/components
lib        → <repo>/@/shared/lib
hooks      → <repo>/@/shared/hooks
ui         → <repo>/@/shared/components/ui
```

As a result, previously generated components were written to `./@/components/ui/` and `./@/lib/utils.ts` instead of `src/shared/`.

## 3. Configuration Fixes

- **`tsconfig.json`:** Added root `"compilerOptions": { "paths": { "@/*": ["./src/*"] } }` (without deprecated `baseUrl`, keeping TypeScript 6 clean).
- **`tsconfig.app.json`:** Already contained `"paths": { "@/*": ["./src/*"] }` and `"strict": true` — preserved unchanged.
- **`vite.config.ts`:** Already mapped `@` to `./src` and configured `@tailwindcss/vite` and local proxies — preserved unchanged.
- **`components.json`:** Preserved valid schema, `radix-nova` style, `lucide` icon library, Tailwind CSS v4 config (`src/index.css`), and `aliases` pointing to `@/shared/*`.
- **`eslint.config.js`:** Added a narrow rule override for `src/shared/components/ui/**/*.{ts,tsx}` allowing shadcn's standard `buttonVariants` and `badgeVariants` exports under `react-refresh/only-export-components`.

## 4. Files Created, Modified, Moved and Removed

### Modified
- `tsconfig.json`
- `src/styles/tokens.css`
- `src/index.css`
- `eslint.config.js`

### Moved
- `@/components/ui/{alert,badge,button,card,checkbox,input,label,select,separator,skeleton}.tsx` → `src/shared/components/ui/`
- `@/lib/utils.ts` → `src/shared/utils/cn.ts`

### Created
- `src/shared/components/ui/dialog.tsx`
- `src/shared/components/ui/dropdown-menu.tsx`
- `src/shared/components/ui/table.tsx`
- `src/shared/components/ui/tooltip.tsx`
- `docs/PHASE_2_FRONTEND_FOUNDATION.md`

### Removed
- Physical root `@/` directory (`@/components/ui`, `@/components`, `@/lib`, `@`) after confirming all files were migrated and zero references remained.

## 5. Updated Frontend Folder Structure (Shared Layer)

```text
src/
├── shared/
│   ├── components/
│   │   ├── ui/
│   │   │   ├── alert.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── checkbox.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── input.tsx
│   │   │   ├── label.tsx
│   │   │   ├── select.tsx
│   │   │   ├── separator.tsx
│   │   │   ├── skeleton.tsx
│   │   │   ├── table.tsx
│   │   │   └── tooltip.tsx
│   │   ├── forms/
│   │   │   ├── TextField.tsx
│   │   │   └── useFormErrors.ts
│   │   └── Icon.tsx
│   ├── utils/
│   │   └── cn.ts
│   └── services/
│       └── api/
├── styles/
│   └── tokens.css
├── index.css
└── main.tsx
```

## 6. Installed Dependencies

No additional npm packages were added or downgraded. Existing stack preserved:
- `react` `^19.3.1`, `react-dom` `^19.3.1`
- `typescript` `~6.0.3`, `vite` `^8.4.5`
- `tailwindcss` `^4.3.5`, `@tailwindcss/vite` `^4.3.5`
- `react-router-dom` `^7.18.8`
- `shadcn` `^4.24.1`, `radix-ui` `^1.10.1`
- `class-variance-authority` `^0.7.1`, `cn` `^0.5.2`, `lucide-react` `^1.96.0`
- `@fontsource-variable/geist` `^6.0.1`, `tw-animate-css` `^1.5.0`

## 7. Shared UI Components

All 14 shadcn/ui components are installed inside `src/shared/components/ui/` and detected by `npx shadcn@4.24.1 info`:

`alert`, `badge`, `button`, `card`, `checkbox`, `dialog`, `dropdown-menu`, `input`, `label`, `select`, `separator`, `skeleton`, `table`, `tooltip`

## 8. Tailwind CSS Configuration

- Tailwind CSS v4 is configured via `@tailwindcss/vite` in `vite.config.ts` and `@import "tailwindcss";` in `src/index.css`.
- Base element resets (`*`, `html`, `body`, `button`, `input`, `:focus-visible`) were moved inside `@layer base` so Tailwind utility classes are never overridden by unlayered resets.
- Geist Variable font (`@fontsource-variable/geist`) is wired to `--font-sans` and `--font-heading`.
- Legacy stylesheets (`src/App.css`, `src/features/billing/ChoosePlan.css`) remain intact until Phase 6 migration.

## 9. Centralized Design Tokens

- Legacy VMS custom properties (`--ink`, `--muted`, `--accent`, `--hover`, `--mint`, `--forest`, `--deep`, `--surface`, `--wash`, `--line`, `--focus`, `--ring`, `--shadow`, `--alert`, `--alert-bg`, `--radius`, `--space`, `--heading`) remain untouched in `src/styles/tokens.css` so existing screens render with zero regressions.
- Namespaced semantic tokens (`--vms-*`) for light and `.dark` modes are defined in `src/styles/tokens.css` using the VMS green/forest palette and mapped to Tailwind utilities (`bg-background`, `text-foreground`, `bg-primary`, `text-primary-foreground`, `bg-muted`, `text-muted-foreground`, `border-border`, `bg-destructive`, `bg-sidebar`, etc.) in `src/index.css` via `@theme inline`.
- Additional semantic status tokens were added: `--vms-success` / `--vms-success-bg`, `--vms-warning` / `--vms-warning-bg`, `--vms-info` / `--vms-info-bg`.

## 10. Verification and Test Results

| Command | Result |
|---|---|
| `python3 -m json.tool components.json` | Passed |
| `npx shadcn@4.24.1 info` | Passed (all paths resolve under `src/shared/...`; 14 components detected) |
| `npm run typecheck` | Passed (0 errors) |
| `npm run lint` | Passed (0 errors, 0 warnings) |
| `node --test tests/*.test.mjs` | Passed (27/27 tests) |
| `npm run build` | Passed (`dist/` built in 117ms) |

*Note:* Interactive browser smoke testing was not executed in this CLI session.

## 11. Remaining Issues or Blockers

- **TooltipProvider:** `tooltip.tsx` requires wrapping the app root in `<TooltipProvider>` when tooltips are rendered (deferred to Phase 3/4 `providers.tsx`).
- **Sandbox network:** `npx shadcn@4.24.1` fetches registry metadata from `https://ui.shadcn.com` (requires network access outside the sandbox).
- **Phase 3+ items intentionally deferred:** `LoginPage.tsx` refactoring, React Router wiring, `AuthProvider`, layouts, and CSS-to-Tailwind migration are untouched in this phase.

## 12. Architectural Decisions

1. **Namespaced `--vms-*` tokens:** Prevents shadcn's `--accent` / `--muted` / `--ring` semantics from colliding with legacy VMS `App.css` custom properties during the incremental migration.
2. **No `baseUrl` in root `tsconfig.json`:** Keeps TypeScript 6 deprecation-free while satisfying `shadcn@4.24.1` path alias resolution.
3. **Scoped ESLint `allowExportNames`:** Preserves `react-refresh/only-export-components` as an error everywhere while cleanly accommodating shadcn's generated `buttonVariants` and `badgeVariants` exports.
