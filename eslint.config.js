import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

// Architecture rules from ai_coding_rules.md §4, §12 and §16.
const API_CLIENT = 'src/shared/services/api/client.ts'
const SIDEBAR_STATE = 'src/shared/components/layout/WorkspaceShell.tsx'
const browserStorage = ['localStorage', 'sessionStorage'].map((name) => ({
  name,
  message: 'Keep session and tenant data in memory. See docs/modules/app-shell.md.',
}))
const directFetch = { name: 'fetch', message: 'Use the shared API client or features/auth/session.ts.' }

function restrictImports(...folders) {
  return ['error', {
    patterns: [{
      group: folders.flatMap((folder) => ['@/' + folder + '/*', '**/../' + folder + '/*']),
      message: 'Dependency direction is app → layouts → features → shared.',
    }],
  }]
}

const hexColor = ['Literal[value=/#[0-9a-f]{3,8}[^"]*\\]/i]', 'TemplateElement[value.raw=/#[0-9a-f]{3,8}[^"]*\\]/i]'].map((selector) => ({
  selector,
  message: 'Use a color token from src/styles/tokens.css.',
}))

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    files: ['src/shared/components/ui/**/*.{ts,tsx}'],
    rules: {
      'react-refresh/only-export-components': [
        'error',
        { allowExportNames: ['buttonVariants', 'badgeVariants'] },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-alert': 'error',
      'no-console': 'error',
      'no-restricted-globals': ['error', directFetch, ...browserStorage],
    },
  },
  { files: ['src/**/*.ts'], rules: { 'no-restricted-syntax': ['error', ...hexColor] } },
  {
    files: ['src/**/*.tsx'],
    ignores: ['src/shared/components/ui/**'],
    rules: {
      'no-restricted-syntax': ['error', ...hexColor,
        { selector: "JSXOpeningElement[name.name='select']", message: 'Use SelectField, FormSelect or FilterSelect.' },
        { selector: "JSXOpeningElement[name.name='table']", message: 'Use DataTable.' }],
    },
  },
  { files: [API_CLIENT], rules: { 'no-restricted-globals': ['error', ...browserStorage] } },
  { files: [SIDEBAR_STATE], rules: { 'no-restricted-globals': ['error', directFetch] } },
  { files: ['src/features/**/*.{ts,tsx}'], rules: { 'no-restricted-imports': restrictImports('app', 'layouts') } },
  { files: ['src/shared/**/*.{ts,tsx}'], rules: { 'no-restricted-imports': restrictImports('app', 'layouts', 'features') } },
])
