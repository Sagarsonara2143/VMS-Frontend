import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

test('production source modules are reachable from the application entry point', () => {
  const root = path.resolve('src')
  const files = new Map()
  function collect(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const filename = path.join(directory, entry.name)
      if (entry.isDirectory()) collect(filename)
      else if (/\.(?:tsx?|css)$/.test(filename) && !filename.endsWith('.d.ts')) files.set(filename, fs.readFileSync(filename, 'utf8'))
    }
  }
  collect(root)
  const { config } = ts.readConfigFile('tsconfig.app.json', ts.sys.readFile)
  const { options } = ts.parseJsonConfigFileContent(config, ts.sys, process.cwd())
  const reached = new Set()
  function visit(filename) {
    if (reached.has(filename) || !files.has(filename)) return
    reached.add(filename)
    const source = files.get(filename)
    const imports = []
    if (filename.endsWith('.css')) {
      for (const match of source.matchAll(/@import\s+['"]([^'"]+)['"]/g)) imports.push(match[1])
    } else {
      const ast = ts.createSourceFile(filename, source, ts.ScriptTarget.Latest, true)
      function inspect(node) {
        if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) imports.push(node.moduleSpecifier.text)
        if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword && node.arguments[0] && ts.isStringLiteral(node.arguments[0])) imports.push(node.arguments[0].text)
        ts.forEachChild(node, inspect)
      }
      inspect(ast)
    }
    for (const specifier of imports) {
      const resolved = ts.resolveModuleName(specifier, filename, options, ts.sys).resolvedModule?.resolvedFileName
      if (resolved) visit(path.resolve(resolved))
      else if (specifier.startsWith('.')) visit(path.resolve(path.dirname(filename), specifier))
    }
  }
  visit(path.join(root, 'main.tsx'))
  assert.deepEqual([...files.keys()].filter(filename => !reached.has(filename)).map(filename => path.relative(root, filename)), [],
    'Remove orphaned source files or connect them to the application; test-only imports do not make production code reachable.')
})
