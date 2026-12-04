#!/usr/bin/env node
/**
 * Fail CI/lint if Unsplash or fetch_photo creep back into assessment asset scripts.
 */
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const scriptsDir = path.join(root, 'scripts')
const genScript = path.join(scriptsDir, 'generate-assessment-images.py')

const TEXT_EXT = new Set(['.py', '.mjs', '.js', '.ts', '.md', '.json'])

async function* walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules') continue
      yield* walk(full)
    } else if (TEXT_EXT.has(path.extname(entry.name))) {
      yield full
    }
  }
}

let failed = false

for await (const file of walk(scriptsDir)) {
  const rel = path.relative(root, file)
  const text = await readFile(file, 'utf8')
  if (path.basename(file).startsWith('check-')) continue
  if (/images\.unsplash\.com|https:\/\/unsplash\.com/i.test(text)) {
    console.error(`assessment-assets check: Unsplash URL in ${rel}`)
    failed = true
  }
}

const gen = await readFile(genScript, 'utf8')
if (/fetch_photo/.test(gen)) {
  console.error('assessment-assets check: fetch_photo still in scripts/generate-assessment-images.py')
  failed = true
}

if (failed) process.exit(1)
console.log('assessment-assets check: ok')