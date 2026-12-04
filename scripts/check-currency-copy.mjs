#!/usr/bin/env node
/**
 * Fails CI when forbidden Australian-dollar copy appears in user-facing sources.
 * Run via: npm run check:copy (also invoked from npm run lint).
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..')

/** @type {{ id: string, regex: RegExp, hint: string }[]} */
const RULES = [
  {
    id: 'a-dollar-prefix',
    regex: /A\$/g,
    hint: 'Use "$" without an A prefix (e.g. "$1,500").',
  },
  {
    id: 'aud-ex-gst',
    regex: /AUD ex GST/i,
    hint: 'Do not mention "AUD ex GST" in user-facing copy.',
  },
  {
    id: 'priced-in-aud',
    regex: /Priced in AUD/i,
    hint: 'Do not use "Priced in AUD" phrasing.',
  },
]

const TEXT_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.html',
  '.md',
  '.json',
  '.txt',
  '.xml',
])

/** Paths relative to repo root */
const SCAN_ROOTS = [
  join(root, 'src'),
  join(root, 'index.html'),
  join(root, 'public'),
]

/** @param {string} dir */
function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name)
    const st = statSync(abs)
    if (st.isDirectory()) {
      walk(abs, files)
    } else {
      files.push(abs)
    }
  }
  return files
}

/** @returns {string[]} */
function collectFiles() {
  const files = new Set()
  for (const entry of SCAN_ROOTS) {
    const st = statSync(entry)
    if (st.isDirectory()) {
      for (const f of walk(entry)) {
        files.add(f)
      }
    } else {
      files.add(entry)
    }
  }
  return [...files].filter((abs) => {
    const ext = abs.slice(abs.lastIndexOf('.'))
    if (!TEXT_EXTENSIONS.has(ext)) return false
    // Sitemap/robots rarely hold marketing copy; still scan .xml/.txt in public.
    return true
  })
}

/** @type {{ file: string, line: number, col: number, ruleId: string, match: string, hint: string }[]} */
const violations = []

for (const abs of collectFiles()) {
  const rel = relative(root, abs)
  const text = readFileSync(abs, 'utf8')
  const lines = text.split('\n')
  for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
    const line = lines[lineIndex]
    for (const rule of RULES) {
      rule.regex.lastIndex = 0
      let match
      while ((match = rule.regex.exec(line)) !== null) {
        violations.push({
          file: rel,
          line: lineIndex + 1,
          col: match.index + 1,
          ruleId: rule.id,
          match: match[0],
          hint: rule.hint,
        })
      }
    }
  }
}

if (violations.length > 0) {
  console.error(
    `check-currency-copy: found ${violations.length} forbidden pattern(s):\n`,
  )
  for (const v of violations) {
    console.error(
      `  ${v.file}:${v.line}:${v.col} [${v.ruleId}] "${v.match}" — ${v.hint}`,
    )
  }
  console.error(
    '\nPrices use "$" without an A prefix; do not add AUD ex GST footnotes.',
  )
  process.exit(1)
}

console.log('check-currency-copy: OK (no forbidden currency copy)')