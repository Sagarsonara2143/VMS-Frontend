---
description: Summarize today's completed work for a work item update
---

Report the tasks completed today.

1. Read the entries in `docs/doc-update-log.md` dated today. If there are any, use only those.
2. Otherwise use `git log --since=midnight --no-merges --format="%h %s"` with `git show --stat` for each commit.
3. If there is nothing in either, say that no tasks were logged or committed today.

For each task give the title, a short summary of what changed and why, the main files and verification results. Do not include other dates. Do not claim verification that the log does not record.
