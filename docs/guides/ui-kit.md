# UI kit

Build every screen from these parts. If something is missing, extend the shared component or add one here, so the next screen can use it too.

## Which component to use

| Need | Use | Import from `@/shared/components/` |
|---|---|---|
| Button | `Button`. Use `variant="primaryAction"` for the main page or form action | `ui/button` |
| Page title and actions | `PageHeader` with `PageActions` (CSV export, create, invite) | `PageHeader`, `PageActions` |
| Table | `DataTable` with typed `DataColumn` definitions | `data-display/DataTable` |
| Page navigation | `Pagination` | `data-display/Pagination` |
| Row actions menu | `RowActionsMenu` | `data-display/TableMenus` |
| Status label | `StatusBadge` | `data-display/StatusBadge` |
| Number card | `MetricCard` | `data-display/MetricCard` |
| Text field | `TextField` | `forms/TextField` |
| Dropdown in a form | `SelectField`, which adds the label. Use `FormSelect` alone when the label or error needs its own layout | `forms/SelectField`, `forms/FormSelect` |
| Dropdown in a filter | `FilterSelect` | `forms/FilterSelect` |
| Search box | `SearchInput` | `forms/SearchInput` |
| Six-digit code | `VerificationCodeInput` | `forms/VerificationCodeInput` |
| Field errors | `useFormErrors` | `forms/useFormErrors` |
| Dialog or confirmation | `Dialog` | `ui/dialog` |
| Message | `Alert` | `ui/alert` |
| Loading a page, loading content | `PageLoader`, `Skeleton` | `feedback/PageLoader`, `ui/skeleton` |
| Page failed to load or render | `RouteErrorPage`, set once on the root route | `feedback/RouteErrorPage` |
| Step progress | `StepIndicator` | `onboarding/StepIndicator` |
| App shell | `AppLayout`, `AppSidebar`, `AppHeader` | `layout/` |
| Icon | `lucide-react` | — |

Add a missing primitive with `npx shadcn@4.24.1 add <component>`. It is generated into `ui/`. This can add a dependency, which needs approval.

## Tables and lists

`src/features/platform/components/CompanyDirectory.tsx` is the reference. New lists match its layout, spacing and behavior.

- Give `DataTable` a `label`. It becomes the table's accessible name.
- Pass `range` to `Pagination` only when the total and page size are known. Otherwise pass `hasPrevious` and `hasNext` from the API.
- If a row opens a detail page, make the whole row clickable with `onRowClick`, and keep a real link or button in the row for keyboard users.
- Controls inside a clickable row must not trigger the row.
- Show a skeleton while loading, different empty messages for "no records" and "no matches", and an alert with retry on failure.
- Search, filter, sort and page on the server.

## Forms

- Validate on submit, show the error next to the field, and move focus to the first invalid field.
- Map server errors with `useFormErrors`. Keep what the user typed.
- Disable the submit button while saving, and guard the handler with a ref. State alone does not stop a fast double click.
- Use a confirmation dialog for destructive actions.
- Give a required dropdown `defaultValue=""` and a `placeholder`. The form then cannot be submitted until the user chooses.
- Do not disable a dropdown while its options load if it already has a value. Disabled fields are left out of the submitted form.
- Never use a native `<select>`, `<table>` or `window.confirm`. ESLint blocks them.

## Styling

- Use semantic classes: `bg-primary`, `text-muted-foreground`, `bg-card`, `border-border`, `bg-success-bg`, `text-warning`, `text-destructive`.
- A new color, shadow or radius is a token in `src/styles/tokens.css`, mapped in `src/index.css`. Never write a hex value in a component. ESLint blocks them.
- Use `brand` for the dark green surfaces, `neutral` for inactive states and `metric-active-*` for the highlighted metric card.
- `cn()` does not know custom shadow names. Do not combine `shadow-panel` with another shadow class in one `cn()` call.
- Join conditional classes with `cn()` from `@/shared/utils/cn`.
- A component's own variant classes stay beside it. Class maps used by several components go in `src/shared/constants/`.
- Write full class names. Tailwind cannot find names built from parts.
- Design for 375, 768 and 1440 px. Wide tables scroll inside their card, never the page.
- Respect reduced motion.
