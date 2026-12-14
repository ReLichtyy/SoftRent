import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { planes } from '../src/content/planes.ts'
import { PAID_PLAN_IDS } from '../src/lib/paid-plans.ts'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const src = join(root, 'src')
const server = join(src, 'server')

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && /\.(ts|tsx|mts|mjs|js|jsx)$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))
}

// Fast check at test time on relative imports only. The build itself fails on any
// path into src/server/, api/ or the stripe package (vite.config.ts, serverCodeOutOfBundle).
// Static `import ... from`, `export ... from`, side-effect `import '...'` and dynamic `import('...')`.
const IMPORT = /(?:^|[\n;])\s*(import|export)(\s+type)?\b[^'"`;]*?from\s*['"]([^'"]+)['"]|(?:^|[\n;])\s*import\s*['"]([^'"]+)['"]|\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g

/** Relative imports in `code` (from `file`) that would pull a src/server module into the bundle: anything but `import type`. */
function runtimeServerImports(code: string, file: string): string[] {
  const found: string[] = []
  for (const match of code.matchAll(IMPORT)) {
    const typeOnly = Boolean(match[2])
    const specifier = match[3] ?? match[4] ?? match[5]
    if (typeOnly || !specifier?.startsWith('.')) continue
    const target = resolve(dirname(file), specifier)
    if (target === server || target.startsWith(server + sep)) found.push(specifier)
  }
  return found
}

test('browser code imports only types from src/server (nothing of it reaches the bundle)', () => {
  const offenders = sourceFiles(src)
    .filter((file) => !file.startsWith(server + sep))
    .flatMap((file) => runtimeServerImports(readFileSync(file, 'utf8'), file).map((spec) => `${relative(root, file)} -> ${spec}`))
  assert.deepEqual(offenders, [])
})

test('the checker flags a runtime import from src/server and allows import type', () => {
  const file = join(src, 'pages', 'public', 'Example.tsx')
  const check = (code: string) => runtimeServerImports(code, file)
  assert.deepEqual(check("import { isPaidPlanId, type PaidPlanId } from '../../server/billing'"), ['../../server/billing'])
  assert.deepEqual(check("import {\n  a,\n} from '../../server/x'\nimport '../../server/y'\nconst m = import('../../server/z')"), [
    '../../server/x',
    '../../server/y',
    '../../server/z',
  ])
  assert.deepEqual(check("import type { Ciclo } from '../../server/billing'"), [])
})

test('paid plan ids match the plans with a service count in src/content/planes.ts', () => {
  assert.deepEqual(
    [...PAID_PLAN_IDS],
    planes.filter((plan) => plan.servicios !== undefined).map((plan) => plan.id),
  )
})
