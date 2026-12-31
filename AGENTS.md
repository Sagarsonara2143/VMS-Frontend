# VMS Frontend — AI Instructions

Entry point for every AI tool (Codex, Claude Code, Cursor and others). Keep this file under 12 KB so tools load all of it. Detail belongs in the linked documents.

VMS is a multi-tenant visitor management SaaS. This repository is the React client. The Django API is the sibling checkout `../VMS-Backend`.

## Start every task here

1. Find the task in [docs/TASK-ROUTER.md](docs/TASK-ROUTER.md) and read only the documents it lists.
2. Read the code you will change. Look for an existing component, hook or helper before writing a new one.
3. For a non-trivial change, state the plan, assumptions and risks first. Ask when a business rule is missing.
4. Open the [ai_coding_rules.md](ai_coding_rules.md) sections named by the router. That file is the full standard.

## Stack and commands

React 19, TypeScript (strict), Vite 8, React Router 7, Tailwind CSS 4, shadcn/ui on Radix, Lucide icons. Node.js 24 or later.

```bash
npm ci                 # install the locked dependencies
npm run dev            # Vite dev server, proxies /api/ and /health/ to the backend
npm run lint           # ESLint, including the architecture rules
npm test               # Node test runner
npm run build          # type-check and production build
npm run check:docs     # after every documentation change
npm run check          # all of the above checks in sequence
```

`lint`, `test`, `build` and `check:docs` do not depend on each other. Run them at the same time to finish sooner.

## Structure

| Path | Responsibility | Document |
|---|---|---|
| `src/features/auth` | Session, sign-in, MFA, recovery, guards, registration screens | [auth](docs/modules/auth.md) |
| `src/features/tenants` | Company selection, workspace, applications, registration API | [tenants](docs/modules/tenants.md) |
| `src/features/platform` | Provider company directory, details, invitations | [platform](docs/modules/platform.md) |
| `src/features/billing` | Plan catalog, checkout, subscriptions, Stripe portal | [billing](docs/modules/billing.md) |
| `src/features/masters`, `src/features/roles` | Organization records, roles and permissions | [organization](docs/modules/organization.md) |
| `src/app`, `src/layouts`, `src/config`, `src/shared` | Routing, shells, navigation, API client, shared UI | [app shell](docs/modules/app-shell.md) |

Dependency direction is `app → layouts → features → shared`. `shared` never imports a feature. ESLint enforces this.

- **Pages** (`features/<name>/pages/*Page.tsx`) assemble a route. They hold no API calls.
- **API modules** build the path, validate the payload with a type guard and return typed data.
- **Hooks** hold state, requests and submission logic.
- **Components** render props.

## Rules that must never be broken

**API**
- Send every request through `shared/services/api/client.ts` or the `authenticated*` functions in `features/auth/session.ts`. Never call `fetch` elsewhere.
- Every response is `{success, message, data}`, defined in the [response contract](../VMS-Backend/docs/contracts/responses.md). The client unwraps it, so validators receive only `data`.
- Validate every payload with a type guard. Reject a payload that belongs to another company.
- Never invent an endpoint or field. Check `../VMS-Backend/docs/contracts/` first.
- Never retry a write, except the single retry the session client makes after a 401.

**Session and tenant isolation**
- Tokens, passwords, MFA keys, recovery codes and payment or reset links stay in memory. Never put them in browser storage, URLs or logs.
- Strip a secret from the URL as soon as it is read.
- Key tenant-scoped providers and panels by account or company, so switching clears old data. Abort requests on unmount and ignore late responses.
- Guards and hidden buttons are for usability only. The backend decides access.
- Accept redirects only to safe internal paths, and Stripe links only on the approved hosts.

**UI**
- Build from the [UI kit](docs/guides/ui-kit.md). No new `<table>`, native `<select>`, custom overlay, inline SVG icon or `window.confirm`.
- Use semantic tokens such as `bg-primary`. No hex colors in components.
- Every screen handles loading, empty, error and success. Forms show field errors and block double submission.
- Every control has a label and works by keyboard. Status is never shown by color alone.

**Code**
- No `any`, `@ts-ignore` or disabled lint rules to hide a problem.
- Module-level constants, option lists and label maps go in `constants/<name>.constants.ts`, not in a component. See [§30](ai_coding_rules.md#30-constants-and-static-values).
- Modules imported by a test in `tests/` use relative imports with the `.ts` extension, because Node loads them directly. See the [testing guide](docs/testing/README.md#how-tests-load-code).

**Secrets and privacy**
- Never read `.env` or other files excluded by [.aiignore](.aiignore). Use `.env.example`.
- Everything in this repository and every `VITE_` variable is public. Use synthetic data in tests and examples.

## Needs explicit approval first

- Adding, upgrading or removing dependencies.
- Changing architecture, authentication, session handling or an API contract.
- Deleting functionality, large refactoring, CI/CD or deployment changes.
- Creating commits, pushing or deploying.

## Before you finish

1. Add or update tests for the changed behavior: success, invalid input, denied access and wrong company where they apply.
2. Run `lint`, `test` and `build`. Report the real output.
3. For a UI change, check the flow in a browser as described in the [testing guide](docs/testing/README.md#browser-check). If you could not, say "browser check not run" and why.
4. Complete the [change checklist](docs/templates/change-update-checklist.md) and update the affected module and flow documents.
5. Add one entry to [docs/doc-update-log.md](docs/doc-update-log.md). Every code change needs one. Never put task history in the README or phase documents.
6. Run `npm run check:docs`.

Never write "should work", "looks correct" or "verify before deploy". They mean a check was skipped.

## Final report

State what changed and why, files affected, components reused, API and tenant isolation impact, checks with actual results, documents updated, and remaining risks. Name any backend work needed but do not invent it.
