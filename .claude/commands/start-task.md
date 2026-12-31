---
description: Route a task to the right documents and present a plan before coding
argument-hint: <what you want to change>
---

Task: $ARGUMENTS

1. Match the task to a row in `docs/TASK-ROUTER.md`. Read the listed documents and rule sections, then the code involved. Do not read unrelated features.
2. Look for existing components, hooks, API functions and helpers that already do part of the work. Check `docs/guides/ui-kit.md` for UI.
3. Present a short plan:
   - goal and acceptance criteria
   - files to change and existing code to reuse
   - API contract used, and whether the backend already supports it
   - permission, session and tenant isolation impact
   - loading, empty, error and success states
   - whether a dependency or other approval is needed
   - tests to add and the browser flow to check
   - documents to update
   - assumptions and open business questions
4. For a small, clear change, continue with the implementation. Otherwise wait for confirmation. Always wait when an item under "Needs explicit approval first" in `AGENTS.md` applies.
