---
description: Verify the change, update documents and write the log entry
---

Finish the current task. Do not skip a step silently.

1. Review `git status` and `git diff`. Point out unrelated changes and leave them untouched.
2. Work through `docs/templates/change-update-checklist.md`.
3. Run `npm run lint`, `npm test` and `npm run build` at the same time. Fix failures and record the actual output.
4. For a UI change, do the browser check in `docs/testing/README.md`. If it cannot run, record it as not run, with the reason.
5. Update the affected module, flow and guide documents.
6. Add an entry at the top of the entries in `docs/doc-update-log.md`, using its format.
7. Run `npm run check:docs` and fix every problem it reports.
8. Give the final report described in `AGENTS.md`. Do not commit unless asked.
