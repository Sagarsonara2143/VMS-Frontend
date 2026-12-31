# Flow: plan selection and checkout

**Goal:** let a verified applicant pay for a plan with Stripe.

**Code:** `src/features/billing/ChoosePlan.tsx`, `src/app/routes/paymentLink.ts`

**Backend:** [payment flow](../../../VMS-Backend/docs/flows/payment-activation.md), [Stripe contract](../../../VMS-Backend/docs/contracts/stripe.md)

## Steps

1. The email link opens `#subscribe?token=…`. The token moves to memory, leaves the URL, and the user lands on `/subscribe`.
2. `ChoosePlan` loads every page of offers. It preselects the reserved plan, or the first monthly plan.
3. The user switches between monthly and yearly, picks a plan and continues.
4. `pay` returns a Stripe URL. It is checked against the approved host before the browser leaves.
5. Stripe returns to `#billing/return` or `#billing/cancel`.
6. The backend activates the company after Stripe confirms the payment, and emails the setup link.

## Failure cases

| Case | Result |
|---|---|
| No token in memory, for example after reload | "Payment link required" |
| Link expired (404) | Message to open the latest email |
| Checkout details changed (409) | Message to check the email or reload plans |
| No plans in the chosen cycle | Empty state with a switch to the other cycle |

## Rules to preserve

- With a reservation, only the reserved plan can be paid.
- Never show payment as complete based on the return URL.
