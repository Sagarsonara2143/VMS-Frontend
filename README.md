# VMS Frontend

React client for VMS, a multi-tenant visitor management platform. The Django API is the sibling checkout [VMS-Backend](../VMS-Backend/README.md).

**Working now:** sign-in with MFA, password recovery, company registration, plan selection with Stripe sandbox checkout, the provider company directory and plan catalog, and the company workspace with organization records, gates and roles. Visitor, appointment and gate movement features are planned.

## Where to look

| Need | Document |
|---|---|
| AI tool instructions | [AGENTS.md](AGENTS.md), and [CLAUDE.md](CLAUDE.md) for Claude Code |
| What to read for a task | [Task router](docs/TASK-ROUTER.md) |
| All documentation | [Documentation index](docs/README.md) |
| Engineering standard | [ai_coding_rules.md](ai_coding_rules.md) |
| Adding a feature or screen | [Development guide](docs/guides/development.md) and [UI kit](docs/guides/ui-kit.md) |
| Business scope and progress | [Phase 1 overview](Project_docs/Phase1.md) and [implementation plan](Project_docs/Phase1-Implementation-Plan.md) |
| What changed and when | [Update log](docs/doc-update-log.md) |

## Local setup

Requires Node.js 24 or later and a running [VMS backend](../VMS-Backend/README.md#local-setup).

```bash
npm ci
npm run dev
```

Vite forwards `/api/` and `/health/` to `http://127.0.0.1:8000`. To use another local port, set `VMS_DEV_BACKEND` in the shell before starting Vite. Only local HTTP origins are accepted.

Never store credentials, tokens or private keys in frontend environment variables.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run lint` | ESLint, including architecture rules |
| `npm run typecheck` | TypeScript check |
| `npm test` | Automated tests |
| `npm run build` | Type-check and build to `dist/` |
| `npm run check:docs` | Check documentation links and coverage |
| `npm run check` | All checks in sequence |
| `npm run preview` | Preview the production build |

See the [testing guide](docs/testing/README.md) for running checks in parallel, single tests and the browser check.

## Stack

React 19, TypeScript, Vite 8, React Router 7, Tailwind CSS 4, shadcn/ui, Lucide icons and the Geist font. Exact versions are in `package.json`.

## Production hosting

The app uses browser history routing. Serve `index.html` for paths that are not files or API routes:

```nginx
location /api/ { proxy_pass http://backend; }
location /health/ { proxy_pass http://backend; }
location / { try_files $uri $uri/ /index.html; }
```
