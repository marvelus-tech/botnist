#!/usr/bin/env node
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const publicDir = path.join(root, 'public')

/** Keep in sync with src/content/guideImagery.ts */
const guideWebpPaths = [
  '/guides/manufacturing-hero.webp',
  '/guides/distribution-hero.webp',
  '/guides/order-desk-inline.webp',
  '/guides/food-hero.webp',
  '/guides/parts-hero.webp',
  '/guides/order-entry-hub-inline.webp',
  '/guides/erp-spoke-hero.webp',
  '/guides/field-notes-trust-inline.webp',
  '/guides/field-notes-agent-inline.webp',
  '/guides/erp-netsuite-inline.webp',
  '/guides/erp-epicor-inline.webp',
  '/guides/erp-quickbooks-inline.webp',
  '/guides/erp-acumatica-inline.webp',
  '/guides/erp-sage-inline.webp',
  '/guides/erp-servicetitan-inline.webp',
  '/guides/erp-edi-vs-human-review-inline.webp',
  '/guides/erp-ocr-needs-human-review-inline.webp',
]

let failed = false
for (const webPath of guideWebpPaths) {
  const disk = path.join(publicDir, webPath.replace(/^\//, ''))
  if (!existsSync(disk)) {
    console.error(`guide-assets check: missing ${webPath}`)
    failed = true
  }
}

if (failed) process.exit(1)
console.log('guide-assets check: ok')