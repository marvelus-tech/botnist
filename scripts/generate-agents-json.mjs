#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..')
const manifest = JSON.parse(readFileSync(join(root, 'src/config/agents-manifest.json'), 'utf8'))

const out = {
  schema_version: 1,
  ...manifest,
}

writeFileSync(join(root, 'public/agents.json'), `${JSON.stringify(out, null, 2)}\n`)

const wellKnownDir = join(root, 'public/.well-known')
mkdirSync(wellKnownDir, { recursive: true })
writeFileSync(join(wellKnownDir, 'agents.json'), `${JSON.stringify(out, null, 2)}\n`)

console.log('generate-agents-json: wrote public/agents.json and public/.well-known/agents.json')