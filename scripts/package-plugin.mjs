#!/usr/bin/env node
/**
 * Package Plugin Directory ZIP (plugin.json + mcp.json only, no secrets).
 */
import { execSync } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..')
const pluginDir = join(root, 'plugin')
const outPath = join(root, 'dist', 'botnist-back-office-audit-plugin.zip')

const files = ['plugin.json', 'mcp.json']

for (const name of files) {
  readFileSync(join(pluginDir, name), 'utf8')
}

mkdirSync(join(root, 'dist'), { recursive: true })

execSync(`zip -j "${outPath}" "${join(pluginDir, 'plugin.json')}" "${join(pluginDir, 'mcp.json')}"`, {
  stdio: 'inherit',
})

console.log(`package-plugin: wrote ${outPath}`)