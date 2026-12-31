# Flow: company registration

**Goal:** verify a new company's administrator before payment.

**Code:** `src/features/auth/registration/`, `src/features/tenants/registration.ts`

**Backend:** [onboarding flow](../../../VMS-Backend/docs/flows/company-onboarding.md), [onboarding contract](../../../VMS-Backend/docs/contracts/onboarding.md)

## Steps

1. `/register` opens the Company, Location, Contact and Verify steps. Fields and steps come from `applicationFields.ts`.
2. While the user types the company code, a delayed check asks the server whether it is free. Continuing from step one waits for that answer.
3. Finishing Contact sends a six-digit code to the administrator email.
4. Verify shows expiry and resend countdowns based on the times the server returned.
5. A correct code shows the success screen. The payment link arrives by email and opens [checkout](plan-checkout.md).
6. `ResumePayment` requests a new link for a pending company.

## Failure cases

| Case | Result |
|---|---|
| Code already taken (409 `company_code_taken`) | Back to step one, error under Company code, draft kept |
| Field error from the server | Back to the first invalid step, draft kept |
| Too many requests (429) | Wait time from `Retry-After` |
| Resend not confirmed | The user is asked to check the inbox before retrying |

## Rules to preserve

- A late availability answer for an old code is ignored.
- The form can submit only once at a time.
- After verification only the administrator email is kept in memory.
- The response's `payment_token` is not used. The emailed link is the only way to pay.
