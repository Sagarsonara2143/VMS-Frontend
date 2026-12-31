# Bug register

Add new bugs with the next number and keep fixed ones. Reporting rules are in the [testing guide](README.md#reporting).

**Date:** 2026-12-29 · **Scope:** Automated refactoring regression suite, static audits, and code review (Phases 1–8). Live browser and backend integration testing were not executed in this CLI session.

## Bugs Found & Resolved During Refactoring

| Bug ID | Module | Title | Severity | Status | Resolution |
|---|---|---|---|---|---|
| BUG-001 | Build / shadcn | Root `tsconfig.json` lacked `paths`, causing `shadcn@4.24.1` to generate components inside literal root `@/` | High | **FIXED** (Phase 2) | Added `compilerOptions.paths` to root `tsconfig.json`, migrated files to `src/shared/`, removed `@/` |
| BUG-002 | Styling / Theme | `shadcn init` appended neutral `:root` tokens after `tokens.css`, overriding VMS green `--accent` and `--muted` | High | **FIXED** (Phase 2) | Namespaced semantic tokens as `--vms-*` and preserved legacy VMS variables |
| BUG-003 | Roles / Masters | Duplicate `<MasterPanel />` rendered inside `RolePanel.tsx` when roles were expanded | Medium | **FIXED** (Phase 5) | Removed duplicate render; guarded by regression test in `tests/routing-security.test.mjs` |
| BUG-004 | Build / ESLint | `react-refresh/only-export-components` flagged shadcn `buttonVariants`/`badgeVariants` and inline route components | Low | **FIXED** (Phases 2 & 4) | Scoped ESLint override for `ui/` variant exports; moved route wrappers to `RouteViews.tsx` |
| BUG-005 | Masters / Roles | After a failed save and Cancel, the old error stayed on the page and appeared in the next record form | Low | **FIXED** (2026-12-31) | Opening or closing a form clears the message; guarded by `tests/master-panel.test.mjs` and `tests/role-panel.test.mjs` |

## Open Bugs

None discovered within the automated/static testing scope. This does **not** guarantee zero runtime bugs; live browser and backend QA remain pending.
