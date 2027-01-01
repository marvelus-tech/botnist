import { test, expect } from '@playwright/test'

const viewports = [
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'tablet-1024', width: 1024, height: 768 },
  { name: 'iphone-390', width: 390, height: 844 },
] as const

const keyRoutes = ['/', '/assessment', '/order-entry'] as const

for (const route of keyRoutes) {
  for (const vp of viewports) {
    test(`no horizontal page overflow: ${route} @ ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height })
      await page.goto(route, { waitUntil: 'networkidle' })
      const metrics = await page.evaluate(() => {
        const el = document.documentElement
        return { scrollWidth: el.scrollWidth, clientWidth: el.clientWidth }
      })
      expect(
        metrics.scrollWidth,
        `scrollWidth ${metrics.scrollWidth} > clientWidth ${metrics.clientWidth}`,
      ).toBeLessThanOrEqual(metrics.clientWidth)
    })
  }
}