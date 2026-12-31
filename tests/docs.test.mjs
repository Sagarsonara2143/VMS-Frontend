import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { anchors, checkDocs } from '../scripts/check-docs.mjs'

test('heading anchors match GitHub, including symbols and repeats', () => {
  assert.deepEqual([...anchors('# Pages & Routes\n## Tests\n## Tests\n```\n# not a heading\n```\n')],
    ['pages--routes', 'tests', 'tests-1'])
})

test('documentation check reports broken links, missing headings, undocumented features and a large entry file', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'vms-docs-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  for (const folder of ['docs/modules', 'src/features/auth', 'src/features/visitors']) {
    mkdirSync(join(root, folder), { recursive: true })
  }
  writeFileSync(join(root, 'docs/modules/auth.md'), '# Auth\n`src/features/auth/`\n')
  writeFileSync(join(root, 'AGENTS.md'),
    '[ok](docs/modules/auth.md#auth) [gone](docs/gone.md) [part](docs/modules/auth.md#nope) `[code](x.md)`\n' + 'x'.repeat(13000))
  const { problems } = checkDocs(root)
  assert.equal(problems.length, 4)
  assert.match(problems.join('\n'), /broken link docs\/gone\.md/)
  assert.match(problems.join('\n'), /missing heading docs\/modules\/auth\.md#nope/)
  assert.match(problems.join('\n'), /no document covers src\/features\/visitors\//)
  assert.match(problems.join('\n'), /AGENTS\.md: \d+ bytes exceeds/)
})
