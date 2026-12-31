// Checks documentation links, feature coverage and the AI entry file size.
// Uses only Node.js, so it runs without installing dependencies.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const MAX_ENTRY_BYTES = 12 * 1024
const DOC_FOLDERS = ['docs', 'Project_docs', '.claude']
const FENCE = /^\s*(```|~~~)[\s\S]*?^\s*\1[^\S\n]*$/gm
const INLINE_CODE = /`[^`\n]*`/g
const LINK = /(?<!!)\[[^\]]*\]\(([^)\s]+)\)/g
const HEADING = /^#{1,6}\s+(.+?)\s*$/gm
const EXTERNAL = /^(https?:|mailto:)/

const read = (path) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n')
const contains = (parent, path) => path === parent || path.startsWith(parent + sep)

function markdownFiles(root) {
  const nested = DOC_FOLDERS.filter((folder) => existsSync(join(root, folder))).flatMap((folder) =>
    readdirSync(join(root, folder), { recursive: true }).map((name) => join(root, folder, name)))
  return [...readdirSync(root).map((name) => join(root, name)), ...nested]
    .filter((path) => path.endsWith('.md') && statSync(path).isFile())
}

/** Builds GitHub-style heading anchors, including suffixes for repeated headings. */
export function anchors(markdown) {
  const found = new Set()
  for (const [, heading] of markdown.replace(FENCE, '').matchAll(HEADING)) {
    const base = heading.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').toLowerCase()
      .replace(/[^\p{L}\p{N}_\- ]/gu, '').trim().replaceAll(' ', '-')
    let slug = base
    for (let number = 1; found.has(slug); number++) slug = base + '-' + number
    found.add(slug)
  }
  return found
}

function linkProblems(root, path) {
  const name = relative(root, path).replaceAll(sep, '/')
  const text = read(path).replace(FENCE, '').replace(INLINE_CODE, '')
  return [...text.matchAll(LINK)].flatMap(([, target]) => {
    if (EXTERNAL.test(target)) return []
    const [location, anchor] = target.split('#')
    const linked = location ? resolve(dirname(path), decodeURIComponent(location)) : path
    if (!contains(root, linked)) {
      // The backend checkout may be absent, so its links are checked only when it is present.
      const parent = dirname(root)
      const sibling = join(parent, relative(parent, linked).split(sep)[0])
      if (!contains(parent, linked) || !existsSync(sibling)) return []
    }
    if (!existsSync(linked)) return [name + ': broken link ' + target]
    if (anchor && linked.endsWith('.md') && !anchors(read(linked)).has(anchor)) {
      return [name + ': missing heading ' + target]
    }
    return []
  })
}

function coverageProblems(root) {
  const modules = join(root, 'docs', 'modules')
  const text = readdirSync(modules).filter((name) => name.endsWith('.md'))
    .map((name) => read(join(modules, name))).join('\n')
  return readdirSync(join(root, 'src', 'features'), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !text.includes('src/features/' + entry.name + '/'))
    .map((entry) => 'docs/modules: no document covers src/features/' + entry.name + '/')
}

export function checkDocs(root) {
  const files = markdownFiles(root)
  const problems = [...files.flatMap((path) => linkProblems(root, path)), ...coverageProblems(root)]
  const size = Buffer.byteLength(read(join(root, 'AGENTS.md')))
  if (size > MAX_ENTRY_BYTES) {
    problems.push('AGENTS.md: ' + size + ' bytes exceeds ' + MAX_ENTRY_BYTES + '. Move detail to a linked document.')
  }
  return { count: files.length, problems }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { count, problems } = checkDocs(resolve(dirname(fileURLToPath(import.meta.url)), '..'))
  if (problems.length) {
    console.error(problems.join('\n'))
    process.exitCode = 1
  } else {
    console.log('Documentation check passed for ' + count + ' files.')
  }
}
