# Documentation index

Working on a task? Open the [task router](TASK-ROUTER.md). It lists the documents to read for each kind of change.

| Folder or file | Answers | Update when |
|---|---|---|
| [TASK-ROUTER.md](TASK-ROUTER.md) | What do I read for this task? | A module, flow or document is added |
| `modules/` | What does this feature own and how is it built? | Screens, hooks, API functions or permissions change |
| `flows/` | What happens step by step for the user? | A journey changes |
| `guides/` | How do I build it here? | A shared component or pattern changes |
| [testing/](testing/README.md) | How do I test, and what must be covered? | Commands, requirements or coverage change |
| [known-gaps.md](known-gaps.md) | Where does the code not meet the standard yet? | A gap is found or fixed |
| `templates/` | What format do I use? | The process changes |
| [doc-update-log.md](doc-update-log.md) | What changed, when and why? | Every code or documentation change |
| `archive/` | How was the 2026-12 refactoring done? | Never. It describes the past and may not match the code |
| [Phase 1 plan](../Project_docs/Phase1-Implementation-Plan.md) and PDFs in `Project_docs/` | What does the business need? | Scope or progress changes |

Each fact has one home. Link to it instead of copying it. API details live in the backend [contracts](../../VMS-Backend/docs/contracts/responses.md) and are not repeated here. If a document disagrees with the code, the code is the current behavior: fix the document, or report it if the intended behavior is unclear.

## Modules

[Auth](modules/auth.md) · [Tenants](modules/tenants.md) · [Platform](modules/platform.md) · [Billing](modules/billing.md) · [Organization and roles](modules/organization.md) · [App shell and shared code](modules/app-shell.md)

## Flows

- [Sign-in and session](flows/sign-in-session.md)
- [Company registration](flows/company-registration.md)
- [Plan selection and checkout](flows/plan-checkout.md)
- [Company workspace](flows/company-workspace.md)

## Guides

- [Development guide](guides/development.md)
- [UI kit](guides/ui-kit.md)
- [Plan catalog data](guides/plan-catalog.md)

## Testing

[Testing guide](testing/README.md) · [Test cases](testing/test-cases.md) · [Bug register](testing/bug-register.md) · [QA report 2026-12-29](testing/qa-execution-2026-12-29.md)
