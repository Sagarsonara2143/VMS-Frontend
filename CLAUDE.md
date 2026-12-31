# VMS Frontend — Claude Code

@AGENTS.md

Shared rules live in `AGENTS.md` so every AI tool follows the same ones. Add only Claude-specific notes here.

## Commands

| Command | Use |
|---|---|
| `/start-task <description>` | Route the task, read the right documents and present a plan |
| `/finish-task` | Verify, update documents and write the log entry |
| `/today` | Summarize today's logged work for a work item |

## Review agents

Use these for changes to session handling, tenant isolation, permissions, payments or shared components, and whenever the user asks for a review. Run the reviewer first, then QA. Small changes do not need them.

- `reviewer` checks architecture, security, accessibility and reuse without editing code.
- `qa` designs and runs test scenarios without editing application code.

`.claude/settings.json` blocks reading `.env` files and asks before dependency changes, commits and pushes.
