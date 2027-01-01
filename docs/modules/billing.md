# Module: billing

**Code:** `src/features/billing/`

## Purpose

Plan catalog management, plan selection, Stripe checkout, subscription status and the customer portal link. It never decides that a payment succeeded.

## Main files

| File | Purpose |
|---|---|
| `client.ts` | All billing requests, payload validation and the Stripe host check |
| `plans.ts` | Labels, plan form values, catalog reading, filtering and CSV |
| `hooks/usePlans.ts` | Loads the catalog with retry |
| `hooks/useBillingAction.ts` | Runs one billing write at a time and maps its error |
| `PlansPanel.tsx`, `components/Plan*.tsx` | Provider plan administration |
| `ChoosePlan.tsx` | Public plan selection and checkout |
| `Billing.tsx` | `SubscriptionPanel` for one company |
| `CustomerPortal.tsx` | Portal link and the checkout return message |

## Endpoints

| Method and path | Function | Access |
|---|---|---|
| POST `billing/offers/` | `offers` | Payment link |
| POST `billing/checkout/` | `pay` | Payment link |
| GET, POST `billing/plans/` | `listPlans`, `createPlan` | Billing staff |
| POST, PATCH `billing/plans/{id}/` | `createPlan` (revision), `publish` | Billing staff |
| GET `billing/subscriptions/{id}/` | `getSubscription` | Billing staff |
| POST `billing/checkout/{id}/` | `issueCheckout` | Billing staff |
| GET `billing/portal/` | `CustomerPortal` | Public |

Contracts: [billing](../../../VMS-Backend/docs/contracts/billing.md), [Stripe](../../../VMS-Backend/docs/contracts/stripe.md).

## Watch out for

- Plan flag PATCH requests compare against the loaded catalog row and send only changed visibility, featured or availability values. Unrelated flags are omitted.

- The company subscription picker reuses the compact `admin` PlanGrid cards from Plans and pricing, with price, limits and module indicators. Its action remains Choose this plan, followed by payment-link confirmation.
- `stripeLink` allows only `checkout.stripe.com` and, for the portal, `billing.stripe.com/p/login/`. Never navigate to an unchecked URL.
- Returning from Stripe is not proof of payment. The return page only tells the user to check their inbox.
- A reserved checkout locks the plan and cycle. Other plans are for comparison only.
- Published terms never change. A revision creates a new plan with a new code, and existing subscribers keep the old terms.
- `readCatalog` throws if any page fails, so an export is never partial.
- The payment token lives in memory in `src/app/routes/paymentLink.ts`. Reloading the page loses it, and the user reopens the email link.
- The overview cards have no data source yet. See [plan catalog data](../guides/plan-catalog.md).

## Tests

`tests/billing.test.mjs`, `tests/plans.test.mjs`
