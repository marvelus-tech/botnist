#!/usr/bin/env node
/**
 * SEO copy guards: em dashes in user-facing sources, meta description length and uniqueness.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..')
const EM_DASH = /\u2014/g

const TEXT_EXTENSIONS = new Set(['.ts', '.tsx', '.html'])

const SCAN_ROOTS = [join(root, 'src'), join(root, 'index.html'), join(root, 'public', 'llms.txt')]

/** @param {string} dir */
function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name)
    const st = statSync(abs)
    if (st.isDirectory()) walk(abs, files)
    else files.push(abs)
  }
  return files
}

/** @type {{ file: string, line: number, col: number }[]} */
const emDashHits = []

for (const entry of SCAN_ROOTS) {
  let files
  try {
    const st = statSync(entry)
    files = st.isDirectory() ? walk(entry) : [entry]
  } catch {
    continue
  }
  for (const abs of files) {
    const ext = abs.slice(abs.lastIndexOf('.'))
    if (!TEXT_EXTENSIONS.has(ext) && !abs.endsWith('llms.txt')) continue
    const rel = relative(root, abs)
    const lines = readFileSync(abs, 'utf8').split('\n')
    lines.forEach((line, lineIndex) => {
      EM_DASH.lastIndex = 0
      let match
      while ((match = EM_DASH.exec(line)) !== null) {
        emDashHits.push({ file: rel, line: lineIndex + 1, col: match.index + 1 })
      }
    })
  }
}

const siteText = readFileSync(join(root, 'src', 'config', 'site.ts'), 'utf8')
const seoStart = siteText.indexOf('export const seo = {')
const seoEnd = siteText.indexOf('} satisfies Record<string, RouteSeo>', seoStart)
const seoBlock = siteText.slice(seoStart, seoEnd)

/** @type {string[]} */
const descriptions = []
const routeRe = /(home|privacy|hire|staffAssessment|fieldNotes):\s*\{[\s\S]*?description:\s*\n?\s*'([^']+)'/g
let routeMatch
while ((routeMatch = routeRe.exec(seoBlock)) !== null) {
  descriptions.push(routeMatch[2])
}

const fieldNotesText = readFileSync(join(root, 'src', 'content', 'fieldNotes.ts'), 'utf8')
const articleSeoRe = /seo:\s*\{[\s\S]*?description:\s*\n\s*'([^']+)'/g
let articleMatch
while ((articleMatch = articleSeoRe.exec(fieldNotesText)) !== null) {
  descriptions.push(articleMatch[1])
}

/** @type {string[]} */
const metaErrors = []
for (const [index, desc] of descriptions.entries()) {
  const len = desc.length
  if (len < 120 || len > 165) {
    metaErrors.push(`seo description #${index + 1}: length ${len} (want 120–165)`)
  }
}
const seen = new Set()
for (const desc of descriptions) {
  if (seen.has(desc)) metaErrors.push(`duplicate meta description`)
  seen.add(desc)
}

let failed = false
if (emDashHits.length > 0) {
  failed = true
  console.error(`check-seo-copy: ${emDashHits.length} em dash(es):\n`)
  for (const hit of emDashHits) console.error(`  ${hit.file}:${hit.line}:${hit.col}`)
}
if (metaErrors.length > 0) {
  failed = true
  console.error('check-seo-copy: meta description issues:\n')
  for (const err of metaErrors) console.error(`  ${err}`)
}

if (failed) process.exit(1)
console.log(`check-seo-copy: OK (${descriptions.length} seo descriptions)`)