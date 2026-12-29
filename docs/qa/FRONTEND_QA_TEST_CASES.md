# Frontend QA Test Cases Matrix

**Date:** 2026-12-29 · **Git Base:** `163601b` (uncommitted refactoring tree) · **Backend:** `http://127.0.0.1:8000` (unreachable in CLI session)

> **Status Key:** `PASS` = Executed & passed · `FAIL` = Executed & failed · `BLOCKED` = Requires live backend, email catcher, Stripe sandbox, or interactive browser · `NOT RUN` = Deferred manual check · `NOT APPLICABLE` = Not implemented in current scope.

## Authentication (`QA-AUTH-*`)

| ID | Scenario | Type | Status | Evidence / Blocker |
|---|---|---|---|---|
| QA-AUTH-001 | Login page renders correctly | Manual / Browser | BLOCKED | No browser attached in CLI session |
| QA-AUTH-002 | Required field validation | Manual / Browser | BLOCKED | No browser attached |
| QA-AUTH-003 | Invalid credentials | Automated + Browser | PASS (contract) / BLOCKED (UI) | `tests/session.test.mjs` |
| QA-AUTH-004 | Valid provider login | Automated + Browser | PASS (contract) / BLOCKED (live) | `tests/session.test.mjs`; backend unreachable |
| QA-AUTH-005 | Valid tenant login | Automated + Browser | PASS (contract) / BLOCKED (live) | `tests/session.test.mjs`; backend unreachable |
| QA-AUTH-006 | Duplicate login submission prevention | Code review / Browser | BLOCKED (UI) | Guarded by `actionRef` + `submittingRef` |
| QA-AUTH-007 | MFA challenge | Automated + Browser | PASS (contract) / BLOCKED (UI) | `tests/session.test.mjs` |
| QA-AUTH-008 | Invalid MFA code | Automated + Browser | BLOCKED (live) | Requires live backend MFA |
| QA-AUTH-009 | Successful MFA verification | Automated + Browser | PASS (contract) / BLOCKED (live) | `tests/session.test.mjs` |
| QA-AUTH-010 | Recovery code acknowledgment | Manual / Browser | BLOCKED | Requires live MFA enrolment |
| QA-AUTH-011 | Session restoration after refresh | Automated + Browser | PASS (contract) / BLOCKED (UI) | `tests/session.test.mjs` |
| QA-AUTH-012 | Session expiry | Automated + Browser | PASS (contract) / BLOCKED (UI) | `tests/session.test.mjs` + `tests/contract.test.mjs` |
| QA-AUTH-013 | Session unavailable and retry | Manual / Browser | BLOCKED | Requires offline backend browser check |
| QA-AUTH-014 | Successful logout | Automated + Browser | PASS (contract) / BLOCKED (UI) | `tests/session.test.mjs` |
| QA-AUTH-015 | Logout failure handling | Manual / Browser | BLOCKED | Requires simulated failed logout in browser |
| QA-AUTH-016 | Forgot password | Automated + Browser | PASS (contract) / BLOCKED (live) | `tests/session.test.mjs` |
| QA-AUTH-017 | Password reset | Automated + Browser | PASS (contract) / BLOCKED (live) | `tests/applications.test.mjs` |
| QA-AUTH-018 | Unauthorized direct route access | Manual / Browser | BLOCKED | Requires browser routing check |
| QA-AUTH-019 | Cross-tab session behavior | Automated + Browser | PASS (contract) / BLOCKED (UI) | `tests/tenants.test.mjs` |
| QA-AUTH-020 | Safe internal redirect handling | Code review / Browser | BLOCKED (UI) | `safeInternalPath()` in `RouteViews.tsx` |

## Provider & Super Admin (`QA-PROVIDER-*`)

| ID | Scenario | Type | Status | Evidence / Blocker |
|---|---|---|---|---|
| QA-PROVIDER-001 | Provider landing page | Browser | BLOCKED | Backend unreachable |
| QA-PROVIDER-002 | Company management navigation | Browser | BLOCKED | Backend unreachable |
| QA-PROVIDER-003 | Company list loading & totals | Automated + Browser | PASS (contract) / BLOCKED (live) | `tests/applications.test.mjs` |
| QA-PROVIDER-004 | Customer invitation | Automated + Browser | PASS (contract) / BLOCKED (live) | `tests/applications.test.mjs` |
| QA-PROVIDER-005 | Company application details | Browser | BLOCKED | Backend unreachable |
| QA-PROVIDER-006 | Application approval | Automated + Browser | PASS (contract) / BLOCKED (live) | `tests/applications.test.mjs` |
| QA-PROVIDER-007 | Application rejection / suspension | Automated + Browser | PASS (contract) / BLOCKED (live) | `tests/applications.test.mjs` |
| QA-PROVIDER-008 | Payment status display | Browser | BLOCKED | Backend unreachable |
| QA-PROVIDER-009 | Subscription plan management | Automated + Browser | PASS (contract) / BLOCKED (live) | `tests/billing.test.mjs` |
| QA-PROVIDER-010 | Provider logout | Browser | BLOCKED | Backend unreachable |
| QA-PROVIDER-011 | Unauthorized tenant access to provider routes | Browser | BLOCKED | Requires live tenant session |

## Billing & Payment (`QA-BILLING-*`)

| ID | Scenario | Type | Status | Evidence / Blocker |
|---|---|---|---|---|
| QA-BILLING-001 | Valid subscription invitation link | Automated + Browser | PASS (in-memory capture) / BLOCKED (live) | `tests/routing-security.test.mjs` |
| QA-BILLING-002 | Invalid subscription invitation link | Automated + Browser | PASS (contract) / BLOCKED (UI) | `tests/routing-security.test.mjs` |
| QA-BILLING-003 | Expired subscription invitation link | Live backend | BLOCKED | Requires backend |
| QA-BILLING-004 | Already-used single-use link | Live backend | BLOCKED | Requires backend |
| QA-BILLING-005 | Available plans display | Automated + Browser | PASS (contract) / BLOCKED (UI) | `tests/billing.test.mjs` |
| QA-BILLING-006 | Empty plans state (`justVerified`) | Browser | BLOCKED | No browser attached |
| QA-BILLING-007 | Plan selection | Browser | BLOCKED | No browser attached |
| QA-BILLING-008 | Billing cycle selection | Browser | BLOCKED | No browser attached |
| QA-BILLING-009 | Checkout initiation | Automated + Browser | PASS (contract) / BLOCKED (sandbox) | `tests/billing.test.mjs` |
| QA-BILLING-010 | Successful test payment | Stripe sandbox | BLOCKED | Sandbox unavailable |
| QA-BILLING-011 | Failed test payment | Stripe sandbox | BLOCKED | Sandbox unavailable |
| QA-BILLING-012 | Payment cancellation | Browser | BLOCKED | No browser attached |
| QA-BILLING-013 | Payment return navigation | Automated + Browser | PASS (handler check) / BLOCKED (UI) | `tests/routing-security.test.mjs` |
| QA-BILLING-014 | Backend payment status verification | Live backend | BLOCKED | Backend unreachable |
| QA-BILLING-015 | Duplicate checkout submission prevention | Code review / Browser | BLOCKED (UI) | Guarded by `busy` state |
| QA-BILLING-016 | Existing subscription portal | Automated + Browser | PASS (Stripe host check) / BLOCKED (live) | `tests/billing.test.mjs` |

## Registration & Onboarding (`QA-REG-*`)

| ID | Scenario | Type | Status | Evidence / Blocker |
|---|---|---|---|---|
| QA-REG-001–020 | Full registration, OTP, countdown, resend, `justVerified`, approval/rejection | Automated + Live | PARTIAL PASS (contract) / BLOCKED (live) | `tests/applications.test.mjs` passes all 10 registration/application contract tests; live email/OTP/browser checks blocked |

## Tenant Workspace & Permissions (`QA-TENANT-*`)

| ID | Scenario | Type | Status | Evidence / Blocker |
|---|---|---|---|---|
| QA-TENANT-001–008 | Loading, switching, clearing stale state, roles & permissions | Automated + Live | PARTIAL PASS (contract) / BLOCKED (live) | `tests/tenants.test.mjs`, `tests/roles.test.mjs` pass; live browser blocked |
| QA-TENANT-009 | Single `MasterPanel` rendering | Automated | PASS | `tests/routing-security.test.mjs` verifies exact count = `1` |
| QA-TENANT-010 | Master data permission restrictions | Automated + Live | PASS (contract) / BLOCKED (live) | `tests/masters.test.mjs` |
| QA-TENANT-011 | Subscription management access | Browser | BLOCKED | Backend unreachable |
| QA-TENANT-012 | Tenant logout | Browser | BLOCKED | Backend unreachable |

## Routing & Legacy Links

| Scenario | Status | Evidence |
|---|---|---|
| `#register`, `#subscribe?token=...`, `#invite?...`, `#reset?...`, `#billing/return`, `#billing/cancel` | PASS (automated) / BLOCKED (browser) | `tests/routing-security.test.mjs` |
| Zero `localStorage`/`sessionStorage` usage for tokens | PASS (static audit) | Verified via `grep` |
| Direct URL navigation / refresh / back-forward | NOT RUN | Requires interactive browser |
| Responsive viewports (`375`–`1920px`) & visual QA | NOT RUN | Requires interactive browser |
| Accessibility keyboard/screen-reader QA | NOT RUN | Requires interactive browser |
