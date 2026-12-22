#!/usr/bin/env node
/**
 * Post-build verification for prerendered SEO (Ahrefs / LLM crawler readiness).
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..')
const dist = join(root, 'dist')

const sitemap = readFileSync(join(root, 'public', 'sitemap.xml'), 'utf8')
const locRe = /<loc>https:\/\/botnist\.com(\/[^<]*)?<\/loc>/g
/** @type {string[]} */
const routes = []
let match
while ((match = locRe.exec(sitemap)) !== null) {
  routes.push(match[1] === undefined || match[1] === '' ? '/' : match[1])
}

function htmlPathForRoute(path) {
  if (path === '/') return join(dist, 'index.html')
  return join(dist, path.replace(/^\//, ''), 'index.html')
}

function stripTags(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '')
}

function wordCount(text) {
  const words = text.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean)
  return words.length
}

function countH1(html) {
  const re = /<h1[^>]*>([\s\S]*?)<\/h1>/gi
  let n = 0
  let m
  while ((m = re.exec(html)) !== null) {
    const inner = m[1].replace(/<[^>]+>/g, '').trim()
    if (inner) n += 1
  }
  return n
}

function internalHrefs(html, fromPath) {
  const re = /href="(\/[^"#?]*)"/g
  /** @type {Set<string>} */
  const hrefs = new Set()
  let m
  while ((m = re.exec(html)) !== null) {
    let href = m[1]
    if (href.length > 1 && href.endsWith('/')) href = href.slice(0, -1)
    hrefs.add(href)
  }
  return hrefs
}

function metaContent(html, name) {
  const re = new RegExp(`<meta\\s+name="${name}"\\s+content="([^"]*)"`, 'i')
  const m = html.match(re)
  return m?.[1] ?? ''
}

function titleText(html) {
  const m = html.match(/<title>([^<]*)<\/title>/i)
  return m?.[1] ?? ''
}

function rootInner(html) {
  const m = html.match(/<div id="root">([\s\S]*)<\/div>\s*<script/i)
  return m?.[1] ?? ''
}

const articlePaths = new Set(
  routes.filter(
    (p) =>
      p.startsWith('/field-notes/') ||
      (p.startsWith('/order-entry/') && p !== '/order-entry/hours-calculator'),
  ),
)

/** @type {Record<string, Set<string>>} */
const outgoing = {}
/** @type {Record<string, Set<string>>} */
const incoming = {}
for (const path of routes) {
  outgoing[path] = new Set()
  incoming[path] = new Set()
}

/** @type {import('node:readline').Interface | null} */
const rows = []

let failed = false

for (const path of routes) {
  const file = htmlPathForRoute(path)
  const row = { path, ok: true, words: 0, h1: 0, titleLen: 0, descLen: 0, links: 0, articleDates: 'n/a' }
  if (!existsSync(file)) {
    row.ok = false
    failed = true
    rows.push({ ...row, note: 'missing file' })
    continue
  }
  const html = readFileSync(file, 'utf8')
  const root = rootInner(html)
  row.words = wordCount(stripTags(root))
  row.h1 = countH1(root)
  const title = titleText(html)
  const desc = metaContent(html, 'description')
  row.titleLen = title.length
  row.descLen = desc.length
  const links = internalHrefs(root, path)
  row.links = links.size
  outgoing[path] = links
  for (const href of links) {
    if (routes.includes(href)) {
      incoming[href].add(path)
    }
  }

  if (row.words < 200) {
    row.ok = false
    failed = true
  }
  if (row.h1 !== 1) {
    row.ok = false
    failed = true
  }
  if (row.titleLen > 60) {
    row.ok = false
    failed = true
  }
  if (row.descLen < 120 || row.descLen > 155) {
    row.ok = false
    failed = true
  }

  if (articlePaths.has(path)) {
    const hasJsonLd = /"datePublished"/.test(html) && /"dateModified"/.test(html)
    const hasOg = /article:published_time/.test(html) && /article:modified_time/.test(html)
    const hasTime = /<time\s+dateTime="/i.test(root)
    row.articleDates = hasJsonLd && hasOg && hasTime ? 'yes' : 'NO'
    if (!hasJsonLd || !hasOg || !hasTime) {
      row.ok = false
      failed = true
    }
  }

  for (const href of links) {
    if (href.includes('www.') || href.endsWith('/index.html')) {
      row.ok = false
      failed = true
    }
  }

  rows.push(row)
}

for (const path of routes) {
  if (path === '/') continue
  if (incoming[path].size < 1) {
    failed = true
    const r = rows.find((x) => x.path === path)
    if (r) r.ok = false
    console.error(`orphan: ${path} has no incoming internal links`)
  }
}

for (const path of routes) {
  if (outgoing[path].size < 1) {
    failed = true
    const r = rows.find((x) => x.path === path)
    if (r) r.ok = false
    console.error(`no outgoing links: ${path}`)
  }
}

const notFound = join(dist, '404.html')
if (!existsSync(notFound)) {
  failed = true
  console.error('missing dist/404.html')
} else {
  const html = readFileSync(notFound, 'utf8')
  if (!/noindex,\s*follow/i.test(html)) {
    failed = true
    console.error('404.html missing noindex, follow')
  }
  if (/<link rel="canonical"/i.test(html)) {
    failed = true
    console.error('404.html must not have canonical')
  }
  if (wordCount(rootInner(html)) < 50) {
    failed = true
    console.error('404.html has low word count in #root')
  }
}

const keyPath = join(dist, 'b7c4e9f12a8d3e6051b9a2f7c8d4e6b0.txt')
if (!existsSync(keyPath)) {
  failed = true
  console.error('missing IndexNow key in dist')
}

const llmsFullPath = join(dist, 'llms-full.txt')
if (!existsSync(llmsFullPath)) {
  failed = true
  console.error('missing dist/llms-full.txt')
} else {
  const llmsFull = readFileSync(llmsFullPath, 'utf8')
  if (llmsFull.trim().length < 500) {
    failed = true
    console.error('dist/llms-full.txt is too short')
  }
  for (const path of routes) {
    const urlNeedle = path === '/' ? 'https://botnist.com/' : `https://botnist.com${path}`
    if (!llmsFull.includes(urlNeedle)) {
      failed = true
      console.error(`llms-full.txt missing route ${path}`)
    }
  }
}

function markdownHrefForRoute(path) {
  if (path === '/') return 'https://botnist.com/index.md'
  return `https://botnist.com${path}.md`
}

function markdownFileForRoute(path) {
  if (path === '/') return join(dist, 'index.md')
  return join(dist, `${path.replace(/^\//, '')}.md`)
}

for (const path of routes) {
  const mdFile = markdownFileForRoute(path)
  if (!existsSync(mdFile)) {
    failed = true
    console.error(`missing markdown file for ${path}`)
    continue
  }
  const htmlFile = htmlPathForRoute(path)
  const html = readFileSync(htmlFile, 'utf8')
  const expectedHref = markdownHrefForRoute(path)
  const altRe = new RegExp(
    `<link rel="alternate" type="text/markdown" href="${expectedHref.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`,
  )
  if (!altRe.test(html)) {
    failed = true
    console.error(`missing or mismatched markdown alternate link on ${path}`)
  }
}

const erpGuidePaths = [
  '/order-entry/netsuite',
  '/order-entry/epicor',
  '/order-entry/quickbooks',
  '/order-entry/acumatica',
  '/order-entry/sage',
  '/order-entry/servicetitan',
  '/order-entry/edi-vs-human-review',
  '/order-entry/ocr-needs-human-review',
]

for (const path of erpGuidePaths) {
  const html = readFileSync(htmlPathForRoute(path), 'utf8')
  if (!/data-short-answer/.test(html) || !/Short answer/i.test(html)) {
    failed = true
    console.error(`ERP guide missing Short answer block: ${path}`)
  }
}

const EN_DASH = /\u2013|\u2014/
for (const path of routes) {
  const html = readFileSync(htmlPathForRoute(path), 'utf8')
  if (EN_DASH.test(html)) {
    failed = true
    console.error(`en/em dash found in prerendered HTML: ${path}`)
  }
}

console.log('\nverify-prerender-seo summary')
console.log('path | ok | words | h1 | title | desc | outLinks | articleDates')
for (const row of rows) {
  console.log(
    `${row.path} | ${row.ok ? 'OK' : 'FAIL'} | ${row.words} | ${row.h1} | ${row.titleLen} | ${row.descLen} | ${row.links} | ${row.articleDates}`,
  )
}

if (failed) process.exit(1)
console.log(`\nverify-prerender-seo: all ${routes.length} routes passed`)