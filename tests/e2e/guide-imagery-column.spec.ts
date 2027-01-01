import { test, expect } from '@playwright/test'

const routes = ['/manufacturing', '/distribution/food', '/order-entry/netsuite'] as const

for (const path of routes) {
  for (const { name, width, height } of [
    { name: 'desktop-1440', width: 1440, height: 900 },
    { name: 'iphone-390', width: 390, height: 844 },
  ]) {
    test(`guide photos stay in content column: ${path} @ ${name}`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.goto(path, { waitUntil: 'networkidle' })

      const column = page.locator('header').first()
      const hero = page.locator('header figure img').first()
      await expect(hero).toBeVisible()

      const columnBox = await column.boundingBox()
      const heroBox = await hero.boundingBox()
      expect(columnBox).not.toBeNull()
      expect(heroBox).not.toBeNull()

      const col = columnBox!
      const img = heroBox!
      const tolerance = 2
      expect(img.x).toBeGreaterThanOrEqual(col.x - tolerance)
      expect(img.x + img.width).toBeLessThanOrEqual(col.x + col.width + tolerance)
      expect(img.width).toBeLessThanOrEqual(col.width + tolerance)
    })
  }
}