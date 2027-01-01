# UI kit

Build every screen from these parts. If something is missing, extend the shared component or add one here, so the next screen can use it too.

## Which component to use

| Need | Use | Import from `@/shared/components/` |
|---|---|---|
| Button | `Button`. Use `variant="primaryAction"` for the main page or form action | `ui/button` |
| Page title and actions | `PageHeader` with `PageActions` (CSV export, create, invite) | `PageHeader`, `PageActions` |
| Table | `DataTable` with typed `DataColumn` definitions | `data-display/DataTable` |
| Page navigation | `Pagination` | `data-display/Pagination` |
| Copyable code | `CopyChip` | `data-display/CopyChip` |
| Status label | `StatusBadge` | `data-display/StatusBadge` |
| Number card | `MetricCard` | `data-display/MetricCard` |
| Text field | `TextField` | `forms/TextField` |
| Dropdown in a form | `SelectField`, which adds the label. Use `FormSelect` alone when the label or error needs its own layout | `forms/SelectField`, `forms/FormSelect` |
| Dropdown in a filter | `FilterSelect` | `forms/FilterSelect` |
| Search box on a list | `SearchForm`. It searches after a pause or on Enter. Use `SearchInput` alone only for other layouts | `forms/SearchForm`, `forms/SearchInput` |
| Long text field | `TextAreaField` | `forms/TextAreaField` |
| Checkbox in a form | `FormCheckbox` | `forms/FormDialog` |
| File selection | `FileUploader`. It selects and validates files, and the form uploads them | `forms/FileUploader` |
| CSV export | `serializeCsv`, `downloadCsv`, which escape spreadsheet formulas | `@/shared/utils/csv` |
| Six-digit code | `VerificationCodeInput` | `forms/VerificationCodeInput` |
| Field errors | `useFormErrors` | `forms/useFormErrors` |
| Form in a dialog | `FormDialog`, or `FormFields` with `FormActions` on a page | `forms/FormDialog` |
| Other dialog or confirmation | `Dialog` | `ui/dialog` |
| Message | `Alert` | `ui/alert` |
| Loading a page, loading content | `PageLoader`, `Skeleton` | `feedback/PageLoader`, `ui/skeleton` |
| Page failed to load or render | `RouteErrorPage`, set once on the root route | `feedback/RouteErrorPage` |
| Step progress | `StepIndicator` | `onboarding/StepIndicator` |
| App shell | `WorkspaceShell`, which combines `AppLayout`, `AppSidebar` and `AppHeader` | `layout/` |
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
- Do not disable a dropdown while its options load. Disabled fields are left out of the submitted form.
- Never use a native `<select>`, `<table>` or `window.confirm`. ESLint blocks them.

## Toast notifications

The application mounts `ApiToaster` once. API success/error notifications come from the common client policy; do not add a second toast around the same request in a page. Keep field errors and import row details on the form/page because short notifications do not replace correction guidance. POST/PATCH success is announced after validated completion, successful background reads stay quiet, and import notifications reflect actual created/rejected counts. See [API notifications](../modules/app-shell.md#api-notifications).

## Styling

- Use semantic classes: `bg-primary`, `text-muted-foreground`, `bg-card`, `border-border`, `bg-success-bg`, `text-warning`, `text-destructive`.
- A new color, shadow or radius is a token in `src/styles/tokens.css`, mapped in `src/index.css`. Never write a hex value in a component. ESLint blocks them.
- Use `brand` for the dark green surfaces and `neutral` for neutral metric icons.
- Join conditional classes with `cn()` from `@/shared/utils/cn`.
- A component's own variant classes stay beside it. Class maps used by several components go in `src/shared/constants/`.
- Write full class names. Tailwind cannot find names built from parts.
- Design for 375, 768 and 1440 px. Wide tables scroll inside their card, never the page.
- Respect reduced motion.
