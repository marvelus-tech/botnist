#!/usr/bin/env node
/**
 * Post-build static HTML for crawlers: full React body via renderToString plus per-route head.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { generateLlmArtifacts } from './generate-llm-artifacts.mjs'

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..')
const dist = join(root, 'dist')
const templatePath = join(dist, 'index.html')

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;')
}

/**
 * @param {string} html
 * @param {{ title: string, description: string, path: string, ogImage?: string, jsonLd: unknown[], article?: { published: string, modified: string } }} page
 * @param {{ canonicalUrl: string, ogImage: string }} site
 */
function injectRouteHead(html, page, site) {
  const pageUrl = page.path === '/' ? site.canonicalUrl : `${site.canonicalUrl}${page.path}`
  const imagePath = page.ogImage ?? site.ogImage
  const imageUrl = `${site.canonicalUrl}${imagePath}`

  let out = html
  out = out.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(page.title)}</title>`)

  if (/<meta\s+name="description"/i.test(out)) {
    out = out.replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${escapeHtml(page.description)}" />`,
    )
  } else {
    out = out.replace(
      /<meta name="viewport"[^>]*\/?>/i,
      (match) => `${match}\n    <meta name="description" content="${escapeHtml(page.description)}" />`,
    )
  }

  const includeCanonical = page.includeCanonical !== false
  if (includeCanonical) {
    if (/<link rel="canonical"/i.test(out)) {
      out = out.replace(
        /<link rel="canonical" href="[^"]*"\s*\/?>/i,
        `<link rel="canonical" href="${escapeHtml(pageUrl)}" />`,
      )
    } else {
      out = out.replace(
        '</head>',
        `    <link rel="canonical" href="${escapeHtml(pageUrl)}" />\n  </head>`,
      )
    }
  } else {
    out = out.replace(/<link rel="canonical"[^>]*\s*\/?>\s*/i, '')
  }

  if (page.robots) {
    if (/<meta\s+name="robots"/i.test(out)) {
      out = out.replace(
        /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
        `<meta name="robots" content="${escapeHtml(page.robots)}" />`,
      )
    } else {
      out = out.replace(
        /<meta name="description"[^>]*\/?>/i,
        (match) => `${match}\n    <meta name="robots" content="${escapeHtml(page.robots)}" />`,
      )
    }
  }

  const stripPatterns = [
    /<meta\s+property="og:[^"]+"\s+content="[^"]*"\s*\/?>\s*/gi,
    /<meta\s+property="article:[^"]+"\s+content="[^"]*"\s*\/?>\s*/gi,
    /<meta\s+name="twitter:[^"]+"\s+content="[^"]*"\s*\/?>\s*/gi,
    /<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/gi,
  ]
  for (const pattern of stripPatterns) {
    out = out.replace(pattern, '')
  }

  const socialBlock = [
    `<meta property="og:type" content="${page.article ? 'article' : 'website'}" />`,
    `<meta property="og:site_name" content="BOTNIST" />`,
    `<meta property="og:title" content="${escapeHtml(page.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(page.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(pageUrl)}" />`,
    `<meta property="og:image" content="${escapeHtml(imageUrl)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(page.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(page.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`,
  ]

  if (page.article) {
    socialBlock.push(
      `<meta property="article:published_time" content="${escapeHtml(page.article.published)}" />`,
      `<meta property="article:modified_time" content="${escapeHtml(page.article.modified)}" />`,
    )
  }

  const jsonLdScripts = page.jsonLd.map(
    (block) => `<script type="application/ld+json">${JSON.stringify(block)}</script>`,
  )

  if (includeCanonical) {
    const mdHref =
      page.path === '/' ? `${site.canonicalUrl}/index.md` : `${site.canonicalUrl}${page.path}.md`
    socialBlock.push(`<link rel="alternate" type="text/markdown" href="${escapeHtml(mdHref)}" />`)
  }

  const injection = [...socialBlock, ...jsonLdScripts].map((line) => `    ${line}`).join('\n')
  return out.replace('</head>', `${injection}\n  </head>`)
}

/** @param {string} html @param {string} appMarkup */
function injectAppMarkup(html, appMarkup) {
  const rootRe = /<div id="root">[\s\S]*?<\/div>/
  if (!rootRe.test(html)) {
    throw new Error('prerender: missing #root in template')
  }
  return html.replace(rootRe, `<div id="root">${appMarkup}</div>`)
}

const template = readFileSync(templatePath, 'utf8')

const vite = await createServer({
  root,
  configFile: join(root, 'vite.config.ts'),
  logLevel: 'error',
  server: { middlewareMode: true },
  appType: 'custom',
})

try {
  const mod = await vite.ssrLoadModule('/src/lib/prerenderPages.ts')
  const serverMod = await vite.ssrLoadModule('/src/entry-server.tsx')
  const indexablePages = mod.getPrerenderPages()
  const pages = [...indexablePages, mod.getNotFoundPrerenderPage()]
  const { site } = await vite.ssrLoadModule('/src/config/site.ts')

  for (const page of pages) {
    const ssrPath = page.out === '404.html' ? '/__prerender_404__' : page.path
    const appMarkup = await serverMod.renderAppAtPath(ssrPath)
    let html = injectRouteHead(template, page, site)
    html = injectAppMarkup(html, appMarkup)
    const outPath = join(dist, page.out)
    mkdirSync(dirname(outPath), { recursive: true })
    writeFileSync(outPath, html, 'utf8')
    console.log(
      `prerender: wrote ${page.out} (${page.title.length} title chars, ${page.jsonLd.length} json-ld)`,
    )
  }

  generateLlmArtifacts(indexablePages, site.canonicalUrl)

  console.log(`prerender: OK (${pages.length} routes)`)
} finally {
  await vite.close()
}