import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

/*
 * Stripe accepts at most 4 levels in an `expand` path (https://docs.stripe.com/expand);
 * a deeper one fails the whole request with a 400. The test doubles cannot see that, so
 * this scans the server code (src/server, api/, scripts/) for every `expand` it sends,
 * and fails on any `expand` written in a form it cannot read.
 */
const MAX_EXPAND_DEPTH = 4

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SERVER_DIRS = ['src/server', 'api', 'scripts'].map((dir) => join(root, dir))

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && /\.(ts|tsx|mts|mjs|js)$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))
}

/** `expand:` followed by an inline array or by the name of an array. */
const EXPAND = /\bexpand\s*:\s*(\[[^\]]*\]|[A-Za-z_$][\w$]*)/g
/** Every use of the word, whatever its form (`{ expand }`, `params.expand =`, `'expand':`...). */
const ANY_EXPAND = /\bexpand\b/g
const STRING = /['"`]([^'"`]*)['"`]/g

function stringsIn(arrayLiteral: string): string[] {
  return [...arrayLiteral.matchAll(STRING)].map((m) => m[1])
}

/** true if the array literal holds only string literals (no spread, variable or call). */
function onlyStrings(arrayLiteral: string): boolean {
  return arrayLiteral.slice(1, -1).replace(STRING, '').replace(/[\s,]/g, '') === ''
}

/**
 * Code without comments (block and line comments), so prose that says "expand" does not
 * count. Block comments keep their line breaks, so reported line numbers stay right.
 */
function withoutComments(code: string): string {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ''))
    .replace(/(^|[^:\\])\/\/[^\n]*/g, '$1')
}

/**
 * Problems with the `expand` values in `code`: paths deeper than MAX_EXPAND_DEPTH, values
 * this check cannot read (an array name not declared in the same file), and any `expand`
 * outside the `expand: [...]` / `expand: NAME` form, whose paths this check cannot see.
 */
function expandProblems(source: string): string[] {
  const code = withoutComments(source)
  const problems: string[] = []
  const readable = new Set([...code.matchAll(EXPAND)].map((m) => m.index))
  for (const m of code.matchAll(ANY_EXPAND)) {
    if (readable.has(m.index)) continue
    const line = code.slice(0, m.index).split('\n').length
    const snippet = code.slice(Math.max(0, m.index - 20), m.index + 30).replace(/\s+/g, ' ').trim()
    problems.push(`line ${line}: expand not written as \`expand: [...]\`, so its paths cannot be checked: ${snippet}`)
  }
  for (const [, value] of code.matchAll(EXPAND)) {
    let array: string
    if (value.startsWith('[')) {
      array = value
    } else {
      const declared = code.match(new RegExp(`\\b${value}\\b[^=\\n]*=\\s*(\\[[^\\]]*\\])`))
      if (!declared) {
        problems.push(`expand: ${value} is not an array declared in this file; write the paths where this test can read them`)
        continue
      }
      array = declared[1]
    }
    if (!onlyStrings(array)) {
      problems.push(`expand: ${array} is not a list of string literals; write the paths where this test can read them`)
      continue
    }
    const paths = stringsIn(array)
    for (const path of paths) {
      const depth = path.split('.').length
      if (depth > MAX_EXPAND_DEPTH) problems.push(`${path} has ${depth} levels (Stripe allows ${MAX_EXPAND_DEPTH})`)
    }
  }
  return problems
}

test('every Stripe expand in the server code is readable and at most 4 levels deep', () => {
  const problems = SERVER_DIRS.flatMap(sourceFiles).flatMap((file) =>
    expandProblems(readFileSync(file, 'utf8')).map((problem) => `${relative(root, file)}: ${problem}`),
  )
  assert.deepEqual(problems, [])
})

test('the expand checker flags deep paths, inline or through a constant, and unreadable values', () => {
  assert.deepEqual(expandProblems("stripe.invoices.retrieve(id, { expand: ['lines.data.price.product'] })"), [])
  assert.deepEqual(expandProblems("stripe.invoices.retrieve(id, { expand: ['lines.data.pricing.price_details.price'] })"), [
    'lines.data.pricing.price_details.price has 5 levels (Stripe allows 4)',
  ])
  assert.deepEqual(
    expandProblems(
      "export const INVOICE_PRICE_EXPAND = ['lines.data.pricing.price_details.price']\nawait stripe.invoices.retrieve(failed.id, { expand: INVOICE_PRICE_EXPAND })",
    ),
    ['lines.data.pricing.price_details.price has 5 levels (Stripe allows 4)'],
  )
  assert.equal(expandProblems("stripe.invoices.retrieve(id, { expand: imported })").length, 1)
})

test('the expand checker flags any expand it cannot read: shorthand, assignment, quoted key', () => {
  assert.deepEqual(expandProblems("stripe.prices.list({ lookup_keys: [key], expand: ['data.currency_options'] })"), [])
  for (const code of [
    'stripe.prices.list({ lookup_keys: [key], expand })',
    "params.expand = ['lines.data.pricing.price_details.price']",
    "stripe.invoices.retrieve(id, { 'expand': ['lines.data.pricing.price_details.price'] })",
    'stripe.invoices.retrieve(id, { ...rest, expand: [...paths] })',
  ]) {
    assert.equal(expandProblems(code).length, 1, code)
  }
  // Prose in comments is not a request parameter.
  assert.deepEqual(expandProblems('// Stripe admite como mucho 4 niveles de expand\n/* sin expand */\nconst x = 1'), [])
})
