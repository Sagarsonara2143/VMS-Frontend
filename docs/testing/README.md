# Testing guide

Tests use the Node.js test runner and live in `tests/`. Rules are in [ai_coding_rules.md §22](../../ai_coding_rules.md#22-testing-and-code-quality) and [§32](../../ai_coding_rules.md#32-mandatory-verification).

## Commands

```bash
npm run lint
npm test
npm run build         # includes the type check
npm run check:docs
```

These four do not depend on each other. Run them at the same time to finish sooner. `npm run check` runs everything in sequence. Do not run `typecheck` and `build` together, because both write the same TypeScript cache.

One file or one test:

```bash
node --test tests/session.test.mjs
node --test --test-name-pattern="expired parallel reads" tests/contract.test.mjs
```

## GitHub check

`.github/workflows/tests.yml` runs the four commands above on every pull request and on pushes to `main`, after a clean `npm ci`. It needs no secrets. It does not replace the [browser check](#browser-check), and it checks links to the backend documents only locally, because GitHub has no sibling checkout.

A failed check blocks merging only when the job "Quality, tests and build" is required by a branch rule on `main`, which a repository administrator sets on GitHub.

## How tests load code

| Code under test | How | Example |
|---|---|---|
| `.ts` module without JSX | Import the file directly. Node removes the types | `tests/session.test.mjs` |
| `.tsx` component | Start Vite in middleware mode, load it with `ssrLoadModule`, render to static HTML | `tests/data-display.test.mjs` |

Node does not know the `@/` alias. A module that a test imports directly, and everything it imports at runtime, needs relative paths with the `.ts` extension. Type-only imports are not affected.

Mock `fetch` with the `success` and `failure` helpers in `tests/responses.mjs`. They match the backend response envelope. To test events in a component without a browser, use `mount` and `find` in `tests/mount.mjs`.

## Mandatory scenarios

Cover each one that applies to the change.

| Area | Scenarios |
|---|---|
| Success | Correct method, path, body and headers. Valid payload accepted |
| Payload | Missing or malformed fields are rejected |
| Tenant isolation | A payload for another company is rejected. Late responses are ignored |
| Session | An expired session refreshes once. A refused refresh signs out |
| Writes | Never sent twice, except the one retry after a 401 |
| Permission | Denied by default. Missing permission hides the action |
| Validation | Field errors reach the right field. Typed values are kept |
| UI states | Loading, empty, no matches, error and success are different |
| Links | Secrets leave the URL. Unknown hosts and external redirects are refused |
| Bug fix | A test that fails without the fix |

Name tests after the behavior, such as `ambiguous failures never cause a second write`. Test behavior rather than source text. Use synthetic data only.

## Browser check

Required for every UI change. Run the backend and `npm run dev`, then check:

- [ ] Main path works from start to finish
- [ ] Loading state appears and the submit button is disabled
- [ ] Validation and server errors appear next to the right field
- [ ] Empty and no-match states read correctly
- [ ] Works with the keyboard only, with visible focus
- [ ] No horizontal page scroll at 375, 768 and 1440 px
- [ ] Nearby screens that share the changed code still work
- [ ] Browser console has no errors

## Known gaps

- Component tests render static HTML. They do not run effects, clicks or focus, so the browser check is the only cover for those.
- There are no end-to-end tests. Most browser cases in [test-cases.md](test-cases.md) are still blocked or not run. Adding Playwright needs approval.
- No coverage tool or formatter is configured. Adding them needs approval.

## Reporting

Record the exact command and result in the [update log](../doc-update-log.md). Write "not run" with the reason when something could not run.

- Update the case in [test-cases.md](test-cases.md) when you run it.
- Add bugs to the [bug register](bug-register.md) with the next `BUG-NNN` number, and keep fixed ones.
- For a larger test cycle, save a report as `docs/testing/<topic>-<YYYY-MM-DD>.md` with scope, environment, scenarios, bugs and remaining risks.
