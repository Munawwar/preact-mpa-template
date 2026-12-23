import fs from 'node:fs'
import path from 'node:path'

// Exclude sub-path imports that aren't actually needed for client code right now.
const excludedImports = [
  'htm/mini',
  'htm/preact/standalone',
  'htm/react',
  'preact/compat',
  'preact/compat/client',
  'preact/compat/compiler-runtime',
  'preact/compat/jsx-dev-runtime',
  'preact/compat/jsx-runtime',
  'preact/compat/package.json',
  'preact/compat/scheduler',
  'preact/compat/server',
  'preact/compat/server.browser',
  'preact/compat/test-utils',
  'preact/debug',
  'preact/debug/package.json',
  'preact/devtools',
  'preact/devtools/package.json',
  'preact/hooks/package.json',
  'preact/jsx-dev-runtime',
  'preact/jsx-runtime',
  'preact/jsx-runtime/package.json',
  'preact/package.json',
  'preact/test-utils',
  'preact/test-utils/package.json',
  // preact-render-to-string is special case as it's only in client package.json
  // to avoid duplicate preact copies on server. It's not supposed to be in
  // client bundle.
  'preact-render-to-string',
]

function rebaseToRoot(entries, baseDir) {
  return Object.fromEntries(
    Object.entries(entries).map(([key, value]) => [
      key,
      value.startsWith('.') ? path.posix.resolve('/', baseDir, value) : value,
    ]),
  )
}

export default {
  // Drop unused subpaths (setting a specifier to undefined removes it before copying)
  imports: Object.fromEntries(excludedImports.map((specifier) => [specifier, undefined])),
  overrides: {
    // SSR-only package living in client/ so it shares the same preact instance
    'preact-render-to-string': { include: false },
  },
  // Custom hook to create a plain importmap.json (instead of importmap.js), for simpler
  // SSR code consumption. Keep nudeps's importmap.js browser injection script in .nudeps/.
  map: '.nudeps/importmap.js',
  hooks: {
    'create-aliases-end'() {
      const baseDir = path.dirname(this.config.map)
      const { imports = {}, scopes = {} } = this.map.map
      const rootRelativeMap = {
        imports: rebaseToRoot(imports, baseDir),
        scopes: Object.fromEntries(
          Object.entries(scopes).map(([scope, scopeImports]) => [
            scope.startsWith('.') ? `${path.posix.resolve('/', baseDir, scope)}/` : scope,
            rebaseToRoot(scopeImports, baseDir),
          ]),
        ),
      }
      fs.writeFileSync('importmap.json', JSON.stringify(rootRelativeMap, null, 2) + '\n')
    },
  },
}
