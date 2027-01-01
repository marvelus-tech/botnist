import { test, expect } from '@playwright/test'

const staticRoutes = [
  '/',
  '/manufacturing',
  '/distribution',
  '/distribution/food',
  '/distribution/parts',
  '/order-entry',
  '/order-entry/hours-calculator',
  '/order-entry/edi-vs-human-review',
  '/order-entry/ocr-needs-human-review',
  '/field-notes',
  '/facts',
  '/hire',
  '/assessment',
  '/results',
  '/report/sample',
  '/privacy',
  '/terms',
  '/back-office-audit',
  '/sample-order-entry',
  '/order-entry/netsuite',
  '/order-entry/epicor',
  '/order-entry/quickbooks',
  '/order-entry/acumatica',
  '/order-entry/sage',
  '/order-entry/servicetitan',
  '/field-notes/trust-before-you-automate-repeat-work',
  '/field-notes/how-to-know-your-agent-works',
] as const

const routes = [...staticRoutes]

const viewports = [
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'tablet-1024', width: 1024, height: 768 },
  { name: 'iphone-390', width: 390, height: 844 },
] as const

for (const route of routes) {
  for (const vp of viewports) {
    test(`footer chrome matches nav: ${route} @ ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height })
      await page.goto(route, { waitUntil: 'networkidle' })
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))

      const edges = await page.evaluate(() => {
        const nav = document.querySelector('[data-site-chrome="primary-nav"]')
        const footer = document.querySelector('[data-site-chrome="footer"]')
        if (!nav || !footer) return null
        const n = nav.getBoundingClientRect()
        const f = footer.getBoundingClientRect()
        return { navLeft: n.left, navRight: n.right, footerLeft: f.left, footerRight: f.right }
      })

      expect(edges, `missing chrome markers on ${route}`).not.toBeNull()
      const tol = 2
      expect(Math.abs(edges!.footerLeft - edges!.navLeft), 'footer left vs nav').toBeLessThanOrEqual(
        tol,
      )
      expect(Math.abs(edges!.footerRight - edges!.navRight), 'footer right vs nav').toBeLessThanOrEqual(
        tol,
      )
    })
  }
}