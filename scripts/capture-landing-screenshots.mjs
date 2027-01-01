/**
 * Capture industries + footer screenshots for landing QA (run with dev or preview server up).
 * Usage: node scripts/capture-landing-screenshots.mjs [--prefix before|after]
 */
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const prefix = process.argv.includes('--prefix')
  ? process.argv[process.argv.indexOf('--prefix') + 1]
  : 'snapshot'

const baseUrl = process.env.BASE_URL ?? 'http://localhost:5173'
const outDir = '/opt/cursor/artifacts'

const viewports = [
  { name: '1440', width: 1440, height: 900 },
  { name: '390', width: 390, height: 844 },
]

async function main() {
  await mkdir(outDir, { recursive: true })
  const browser = await chromium.launch()
  for (const vp of viewports) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } })
    await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' })
    await page.locator('#industries').scrollIntoViewIfNeeded()
    await page.waitForTimeout(400)
    await page.locator('#industries').screenshot({
      path: `${outDir}/${prefix}-industries-${vp.name}.png`,
    })
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await page.waitForTimeout(300)
    const footer = page.locator('footer').first()
    await footer.screenshot({ path: `${outDir}/${prefix}-footer-${vp.name}.png` })
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }))
    console.log(`${vp.name}: scrollWidth=${overflow.scrollWidth} clientWidth=${overflow.clientWidth} overflow=${overflow.scrollWidth > overflow.clientWidth}`)
    await page.close()
  }
  await browser.close()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})