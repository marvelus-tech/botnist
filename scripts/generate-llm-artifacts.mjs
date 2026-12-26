#!/usr/bin/env node
/**
 * Build dist/llms-full.txt and per-route dist/*.md from prerendered HTML.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  extractH1,
  htmlToMarkdown,
  rootInnerHtml,
} from './lib/html-to-markdown.mjs'

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..')
const dist = join(root, 'dist')

/**
 * @param {string} path
 */
function htmlPathForRoute(path) {
  if (path === '/') return join(dist, 'index.html')
  return join(dist, path.replace(/^\//, ''), 'index.html')
}

/**
 * @param {string} path
 */
function markdownOutPath(path) {
  if (path === '/') return join(dist, 'index.md')
  return join(dist, `${path.replace(/^\//, '')}.md`)
}

/**
 * @param {string} path
 * @param {string} canonicalUrl
 */
function markdownPublicUrl(path, canonicalUrl) {
  if (path === '/') return `${canonicalUrl}/index.md`
  return `${canonicalUrl}${path}.md`
}

/**
 * @param {{ path: string, title: string, description: string, article?: { published: string, modified: string } }[]} pages
 * @param {string} canonicalUrl
 */
export function generateLlmArtifacts(pages, canonicalUrl) {
  const sections = []
  sections.push('# BOTNIST full site export for LLMs')
  sections.push('')
  sections.push(`Canonical site: ${canonicalUrl}`)
  sections.push(`Generated during npm run build. Machine-readable copies: ${canonicalUrl}/llms-full.txt and per-page .md files linked with rel="alternate".`)
  sections.push('')

  for (const page of pages) {
    const htmlFile = htmlPathForRoute(page.path)
    const fullHtml = readFileSync(htmlFile, 'utf8')
    const inner = rootInnerHtml(fullHtml)
    const h1 = extractH1(inner) || page.title
    const bodyMd = htmlToMarkdown(inner)
    const pageUrl = page.path === '/' ? `${canonicalUrl}/` : `${canonicalUrl}${page.path}`
    const mdUrl = markdownPublicUrl(page.path, canonicalUrl)

    const mdDoc = [
      `# ${h1}`,
      '',
      `- Canonical: ${pageUrl}`,
      `- Meta description: ${page.description}`,
      page.article
        ? `- Published: ${page.article.published}\n- Updated: ${page.article.modified}`
        : null,
      '',
      bodyMd,
      '',
    ]
      .filter((line) => line !== null)
      .join('\n')

    const outMd = markdownOutPath(page.path)
    mkdirSync(dirname(outMd), { recursive: true })
    writeFileSync(outMd, mdDoc, 'utf8')

    sections.push('---')
    sections.push('')
    sections.push(`## ${page.title}`)
    sections.push('')
    sections.push(`- URL: ${pageUrl}`)
    sections.push(`- Markdown: ${mdUrl}`)
    sections.push(`- Description: ${page.description}`)
    if (page.article) {
      sections.push(`- Updated: ${page.article.modified}`)
    }
    sections.push('')
    sections.push(`### ${h1}`)
    sections.push('')
    sections.push(bodyMd)
    sections.push('')
  }

  writeFileSync(join(dist, 'llms-full.txt'), sections.join('\n'), 'utf8')
  console.log(`llm-artifacts: wrote dist/llms-full.txt and ${pages.length} .md files`)
}