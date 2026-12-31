# Frontend cleanup and responsive review

Date: 2026-12-31

## Scope and findings

Reviewed the production source import graph from `src/main.tsx`, TypeScript unused-local and unused-parameter checks, exported symbol references, repeated presentation and download code, and shared mobile/tablet layouts. No dependencies were added. Existing application routes and backend permission checks remain in place.

Removed eight unused or redundant files:

- `src/App.css`: legacy stylesheet with no imports.
- `src/shared/components/Icon.tsx`: superseded by Lucide icons.
- `src/shared/components/data-display/TableMenus.tsx`: no production consumers.
- `src/shared/components/ui/dropdown-menu.tsx`: used only by the unused table menu.
- `src/shared/components/ui/separator.tsx`: no consumers.
- `src/features/tenants/components/RegistrationStepper.tsx`: unused forwarding export.
- `src/features/tenants/hooks/useRegistration.ts`: unused forwarding export.
- `src/features/tenants/pages/RegistrationPage.tsx`: forwarding module; routing now imports the registration page directly.

Removed unused `AppLayoutConfig` and `CompanyBreadcrumbContext` types. The payment-token reset helper remains because routing security tests use it to isolate token capture scenarios. Tenant `/workspace` functionality remains necessary for client accounts; platform accounts are routed to the platform portal.

## Shared implementations

| Concern | Shared implementation | Consumers |
| --- | --- | --- |
| Metric cards | `shared/components/data-display/MetricCard.tsx` | Platform company summary, application statistics, tenant overview |
| Status pills | `shared/components/data-display/StatusBadge.tsx` | Platform directory, tenant records, application tables, subscription status |
| Copyable codes | `shared/components/data-display/CopyChip.tsx` | Platform company directory and company details |
| CSV serialization/downloads | `shared/utils/csv.ts` | Company exports, plan exports, employee import template |
| Form field layout | Existing `FormFields` | Registration details and existing record dialogs |
| Sidebar tooltips | Existing shared Radix tooltip primitives | Collapsed sidebar links and account controls |

CSV output retains UTF-8 BOM, quoted cells and spreadsheet formula escaping. Object URLs are released even when a download click throws. Copy controls expose live feedback and visible clipboard errors. Shared status and metric styling follow the platform presentation. The `/subscribe` chooser keeps its existing layout and plan cards.

## Responsive changes and verification

Shared headers wrap long titles, descriptions and breadcrumb text. Page actions can wrap to available space. Registration fields use one field per row, and its actions stack on phones. Subscription headings and controls handle narrow containers. The company detail loading skeleton no longer imposes a fixed 24rem width. Sidebar navigation scrolls at short desktop/tablet landscape heights; portaled tooltips stay outside the scrolling region.

An isolated local browser fixture rendered the real shared shell, metrics, search, table, copy control, uploader and form dialog. Headless Chrome checks passed at:

| Viewport | Checks |
| --- | --- |
| 375 × 812 | No page overflow; menu visible; vertical drawer opens, fits and closes; dialog fits; fields occupy separate rows |
| 525 × 748 | Same phone checks |
| 768 × 1024 | Same tablet drawer and dialog checks |
| 1024 × 600 | No page overflow; desktop navigation scrolls; dialog fits; fields occupy separate rows |
| 1280 × 800 | Same desktop checks |

`npm run check` runs typecheck, ESLint, tests and production build. Regression coverage includes source reachability, CSV escaping and cleanup, metric filtering and disabled controls, copy-control accessibility, and existing route/form/import behavior. The source reachability test prevents new orphaned `.ts`, `.tsx` and local `.css` files from accumulating.

## Limits

The browser checks used synthetic data and shared-component fixtures, not authenticated backend workflows or every possible page state. Import reachability cannot prove every exported function or every runtime branch is necessary. Unused dependencies and dependency upgrades were not changed. The existing production bundle warning above 500 kB remains; route splitting is separate performance work.
