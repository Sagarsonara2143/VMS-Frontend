# VMS frontend

**Task 3 — Development sessions.** [Session contract](../VMS-Backend/docs/contracts/session.md). The page restores the session on load, signs in with email and password, displays the authenticated email and signs out. Keep Vite and Django on the same browser origin through the proxy. Run `node --test tests/*.test.mjs` for client contract tests. Live verification requires the approved backend schema. Production auth remains disabled.

**Task 2 — Identity and sign-in layout.** The responsive email and password form uses one global email per account. Tenant membership is separate. Task 3 connects the form to the development API. Check the connection independently below the form.

## Phase 1 connection check

With the existing development dependencies available, run `npm run dev`. Vite proxies `/health/` and `/api/` to `http://127.0.0.1:8000`. For a different loopback port, export `VMS_DEV_BACKEND` before starting Vite. Keep credentials out of browser settings. Deployed environments must route those paths through a same-origin reverse proxy.

The startup screen checks liveness then database readiness. Retry after a failure or check again after success. A successful probe does not establish a user session. See the [backend contract](../VMS-Backend/docs/contracts/health.md) and [Phase 1 plan](Project_docs/Phase1-Implementation-Plan.md).

Run `node --test tests/health.test.mjs` with Node 24+ for the isolated client checks. Run `npm run lint`, `npm run typecheck` and `npm run build` for project checks. Confirm the screen with Django offline, PostgreSQL unavailable and both available before closing Task 1.

## React and Vite tooling

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
