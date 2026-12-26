#!/usr/bin/env node
/**
 * Submit all sitemap URLs to IndexNow after production deploy.
 * Key file: public/b7c4e9f12a8d3e6051b9a2f7c8d4e6b0.txt
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..')
const HOST = 'botnist.com'
const KEY = 'b7c4e9f12a8d3e6051b9a2f7c8d4e6b0'
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`

const sitemap = readFileSync(join(root, 'public', 'sitemap.xml'), 'utf8')
const locRe = /<loc>([^<]+)<\/loc>/g
/** @type {string[]} */
const urlList = []
let match
while ((match = locRe.exec(sitemap)) !== null) {
  urlList.push(match[1].trim())
}

if (urlList.length !== 26) {
  console.error(`indexnow: expected 26 sitemap URLs, got ${urlList.length}`)
  process.exit(1)
}

const body = {
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOCATION,
  urlList,
}

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(body),
})

const text = await response.text()
if (!response.ok) {
  console.error(`indexnow: HTTP ${response.status}`, text)
  process.exit(1)
}

console.log(`indexnow: submitted ${urlList.length} URLs (HTTP ${response.status})`)
if (text.trim()) console.log(text.trim())