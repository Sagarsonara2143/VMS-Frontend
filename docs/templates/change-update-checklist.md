# Change checklist

Use before finishing any change. Skip lines that do not apply, but do not skip a section.

## Code

- [ ] Existing components, hooks and helpers reused, with no duplicate logic
- [ ] Requests are in an API module, state in a hook, and markup in components
- [ ] Constants, option lists and labels are outside components
- [ ] No unused imports, dead code or debug output

## Security and data

- [ ] Every payload validated, including the company ID where it has one
- [ ] No secret in storage, URLs, logs or error messages
- [ ] Requests aborted on unmount, and late responses ignored
- [ ] State cleared when the account or company changes
- [ ] Double clicks and repeated submissions are harmless

## UI

- [ ] Built from the [UI kit](../guides/ui-kit.md) with semantic tokens
- [ ] Loading, empty, error and success states present
- [ ] Labels, keyboard use and visible focus work
- [ ] Works at 375, 768 and 1440 px

## Verification

- [ ] Tests added or updated for the [mandatory scenarios](../testing/README.md#mandatory-scenarios)
- [ ] `npm run lint`, `npm test` and `npm run build` run and results recorded
- [ ] [Browser check](../testing/README.md#browser-check) done, or marked as not run with the reason

## Documentation

| If this changed | Update |
|---|---|
| Screen, hook, API function or permission use | `docs/modules/` |
| Steps or states of a journey | `docs/flows/` |
| Shared component or styling rule | `docs/guides/ui-kit.md` |
| Route, navigation item or email link | `docs/modules/app-shell.md` |
| Environment variable or setup step | `.env.example`, `README.md` |
| New document or feature | `docs/README.md`, `docs/TASK-ROUTER.md`, the table in `AGENTS.md` |
| A known gap was fixed or found | `docs/known-gaps.md` |
| Phase 1 step progress | `Project_docs/Phase1-Implementation-Plan.md` |

- [ ] Entry added to the [update log](../doc-update-log.md)
- [ ] `npm run check:docs` passes
