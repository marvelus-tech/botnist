#!/usr/bin/env node
/**
 * Post-build static HTML snapshots for crawlers and LLM fetchers.
 * Serves dist via vite preview, captures fully hydrated routes.
 */
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'node:net'
import { chromium } from 'playwright'

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..')
const dist = join(root, 'dist')

/** Vercel build images lack Playwright OS libs; deploy SPA here, prerender locally or in CI. */
if (process.env.VERCEL === '1') {
  console.log('prerender: skip on Vercel (run npm run build locally to refresh static HTML).')
  process.exit(0)
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = createServer()
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      if (!address || typeof address === 'string') {
        server.close()
        reject(new Error('Could not allocate preview port'))
        return
      }
      const { port } = address
      server.close(() => resolve(port))
    })
    server.on('error', reject)
  })
}

const port = await getFreePort()
const baseUrl = `http://127.0.0.1:${port}`

/** @type {{ path: string, out: string, waitSelector: string, minText: number }[]} */
const ROUTES = [
  { path: '/', out: 'index.html', waitSelector: '#hero-heading', minText: 900 },
  {
    path: '/assessment',
    out: 'assessment/index.html',
    waitSelector: '#assessment-value-heading',
    minText: 2500,
  },
  { path: '/hire', out: 'hire/index.html', waitSelector: 'h1', minText: 200 },
  { path: '/privacy', out: 'privacy/index.html', waitSelector: 'h1', minText: 150 },
  {
    path: '/field-notes',
    out: 'field-notes/index.html',
    waitSelector: '#field-notes-heading',
    minText: 200,
  },
  {
    path: '/field-notes/how-to-know-your-agent-works',
    out: 'field-notes/how-to-know-your-agent-works/index.html',
    waitSelector: 'h1',
    minText: 1200,
  },
  {
    path: '/field-notes/trust-before-you-automate-repeat-work',
    out: 'field-notes/trust-before-you-automate-repeat-work/index.html',
    waitSelector: 'h1',
    minText: 1200,
  },
  { path: '/results', out: 'results/index.html', waitSelector: 'h1', minText: 400 },
  { path: '/report/sample', out: 'report/sample/index.html', waitSelector: 'h1', minText: 350 },
  {
    path: '/order-entry',
    out: 'order-entry/index.html',
    waitSelector: 'h1',
    minText: 1200,
  },
  {
    path: '/order-entry/netsuite',
    out: 'order-entry/netsuite/index.html',
    waitSelector: 'h1',
    minText: 2000,
  },
  {
    path: '/order-entry/epicor',
    out: 'order-entry/epicor/index.html',
    waitSelector: 'h1',
    minText: 2000,
  },
  {
    path: '/order-entry/quickbooks',
    out: 'order-entry/quickbooks/index.html',
    waitSelector: 'h1',
    minText: 2000,
  },
  {
    path: '/order-entry/acumatica',
    out: 'order-entry/acumatica/index.html',
    waitSelector: 'h1',
    minText: 2000,
  },
  {
    path: '/order-entry/sage',
    out: 'order-entry/sage/index.html',
    waitSelector: 'h1',
    minText: 2000,
  },
  {
    path: '/order-entry/servicetitan',
    out: 'order-entry/servicetitan/index.html',
    waitSelector: 'h1',
    minText: 2000,
  },
  {
    path: '/order-entry/edi-vs-human-review',
    out: 'order-entry/edi-vs-human-review/index.html',
    waitSelector: 'h1',
    minText: 2000,
  },
  {
    path: '/order-entry/ocr-needs-human-review',
    out: 'order-entry/ocr-needs-human-review/index.html',
    waitSelector: 'h1',
    minText: 2000,
  },
  {
    path: '/sample-order-entry',
    out: 'sample-order-entry/index.html',
    waitSelector: 'h1',
    minText: 400,
  },
  {
    path: '/order-entry/hours-calculator',
    out: 'order-entry/hours-calculator/index.html',
    waitSelector: 'h1',
    minText: 500,
  },
  {
    path: '/manufacturing',
    out: 'manufacturing/index.html',
    waitSelector: 'h1',
    minText: 5500,
  },
  {
    path: '/distribution',
    out: 'distribution/index.html',
    waitSelector: 'h1',
    minText: 5500,
  },
  {
    path: '/distribution/food',
    out: 'distribution/food/index.html',
    waitSelector: 'h1',
    minText: 2200,
  },
  {
    path: '/distribution/parts',
    out: 'distribution/parts/index.html',
    waitSelector: 'h1',
    minText: 2000,
  },
]

function waitForServer(url, timeoutMs = 60_000) {
  const start = Date.now()
  return new Promise((resolve, reject) => {
    const tick = async () => {
      try {
        const res = await fetch(url)
        if (res.ok) {
          resolve(undefined)
          return
        }
      } catch {
        // keep polling
      }
      if (Date.now() - start > timeoutMs) {
        reject(new Error(`Preview server did not start within ${timeoutMs}ms`))
        return
      }
      setTimeout(tick, 300)
    }
    tick()
  })
}

const preview = spawn(
  'npx',
  [
    'vite',
    'preview',
    '--port',
    String(port),
    '--strictPort',
    '--host',
    '127.0.0.1',
    '--bypass-lock',
  ],
  { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] },
)

let previewLog = ''
preview.stderr?.on('data', (chunk) => {
  previewLog += chunk.toString()
})
preview.stdout?.on('data', (chunk) => {
  previewLog += chunk.toString()
})

try {
  await waitForServer(baseUrl)
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage()

  for (const route of ROUTES) {
    const url = `${baseUrl}${route.path}`
    await page.goto(url, { waitUntil: 'networkidle', timeout: 90_000 })
    await page.waitForSelector(route.waitSelector, { timeout: 30_000 })

    const textLength = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').trim().length)
    if (textLength < route.minText) {
      throw new Error(
        `Prerender ${route.path}: body text length ${textLength} below minimum ${route.minText}`,
      )
    }

    const html = await page.content()
    const outPath = join(dist, route.out)
    mkdirSync(dirname(outPath), { recursive: true })
    writeFileSync(outPath, html, 'utf8')
    console.log(`prerender: wrote ${route.out} (${textLength} chars text)`)
  }

  await browser.close()
  console.log('prerender: OK')
} catch (error) {
  console.error(previewLog)
  throw error
} finally {
  preview.kill('SIGTERM')
}