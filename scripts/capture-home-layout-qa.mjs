import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:4173'
const outDir = '/opt/cursor/artifacts'

const viewports = [
  { tag: '1440', width: 1440, height: 900 },
  { tag: '1024', width: 1024, height: 768 },
  { tag: '768', width: 768, height: 900 },
  { tag: '390', width: 390, height: 844 },
]

async function main() {
  await mkdir(outDir, { recursive: true })
  const browser = await chromium.launch()
  for (const vp of viewports) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } })
    await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' })
    await page.screenshot({ path: `${outDir}/home-full-${vp.tag}.png`, fullPage: true })
    await page.locator('#how-we-work').screenshot({ path: `${outDir}/how-we-work-${vp.tag}.png` })
    if (vp.tag === '1440' || vp.tag === '390') {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
      await page.waitForTimeout(250)
      await page.locator('footer').first().screenshot({ path: `${outDir}/footer-${vp.tag}.png` })
    }
    await page.close()
  }
  await browser.close()
  console.log('wrote screenshots to', outDir)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})