# Known gaps

Places where the code does not meet the [standard](../ai_coding_rules.md) yet. Found in the review on 2026-12-31. New code must follow the standard. When you change a listed file, fix its gap in the same task if it is small, then remove the row.

Larger items need approval before starting.

## Behavior

| Area | Gap | Suggested fix |
|---|---|---|
| `platform/pages/CompanyDetailsPage.tsx` | Finds a company by reading up to 10 list pages, so a company further down cannot be opened by direct link | A backend detail endpoint |
| `billing/PlansPanel.tsx` | Overview cards have no data source | A backend summary endpoint, see [plan catalog data](guides/plan-catalog.md) |

## UI kit

| Area | Gap | Suggested fix |
|---|---|---|
| `FormSelect`, all forms that use it | When a required choice is missing, the browser message appears but focus goes to a hidden field, so keyboard users see no focus ring | Validate in the form, show the error under the field and focus the dropdown |
| `CompanyDetailsPage.tsx`, `AppSidebar.tsx`, `DataTable.tsx` and 6 other files | Tailwind palette colors such as `slate-500` and `emerald-600` instead of semantic tokens | Choose a semantic token for each use. Some shades will change slightly, so a design decision is needed |
| `tenants/workspace.css` | Hex colors in CSS, which ESLint does not check | Use the variables in `src/styles/tokens.css` |
| `src/App.css` | Not imported by any file | Confirm it is unused, then delete it |
| `tenants/CompanyWorkspace.tsx` | Uses the local `Icon` component | Lucide icons, then delete `Icon.tsx` |

## Structure

| Area | Gap | Suggested fix |
|---|---|---|
| `platform/pages/CompanyDetailsPage.tsx` (590 lines), `masters/MasterPanel.tsx`, `billing/components/PlanFormDialog.tsx` (326) | Requests, state and markup in one file | Move state to hooks and split the tabs or forms |
| `billing/plans.ts`, `billing/PlansPanel.tsx`, `masters/api.ts`, `roles/access.ts`, `tenants/applicationFields.ts`, `platform/companyDirectory.ts` and others | Labels and option lists beside logic | `constants/<name>.constants.ts`, see [§30](../ai_coding_rules.md#30-constants-and-static-values) |
| `billing/plans.ts`, `platform/companyDirectory.ts` | CSV escaping and download written twice | One helper in `shared/utils` |
| `platform/components/InviteCompanyDialog.tsx`, `billing/CustomerPortal.tsx` | Requests inside components | Move to the feature's API module |
| `layouts/PlatformLayout.tsx` | Imports breadcrumbs from `app/`, against the dependency direction | Move `breadcrumbs.ts` to `config/navigation` |
| `auth/registration` and `tenants` | Depend on each other through re-exports | Keep registration in one feature |
| All features | No public entry point, so features import each other's internal files | Decide whether to add `index.ts` files |

## Unused files

Nothing imports these. Delete them after approval.

- `src/App.css`
- `src/features/tenants/components/RegistrationStepper.tsx`
- `src/shared/components/ui/card.tsx`, `src/shared/components/ui/separator.tsx`
- The `embla-carousel-react` dependency

`RowActionsMenu` in `TableMenus.tsx` is also unused, but it is part of the UI kit for future tables.
