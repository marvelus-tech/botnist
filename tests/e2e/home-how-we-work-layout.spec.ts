import { test, expect } from '@playwright/test'

const homeContentViewports = [
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'tablet-1024', width: 1024, height: 768 },
  { name: 'tablet-768', width: 768, height: 900 },
  { name: 'iphone-390', width: 390, height: 844 },
] as const

for (const vp of homeContentViewports) {
  test(`how-we-work column aligns with main content @ ${vp.name}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height })
    await page.goto('/', { waitUntil: 'networkidle' })

    const edges = await page.evaluate(() => {
      const howSection = document.querySelector('#how-we-work')
      const maths = document.querySelector('#maths')
      const refColumn = maths?.parentElement
      const howHeading = document.querySelector('#how-we-work-heading')
      const refHeading = document.querySelector('#method-heading') ?? document.querySelector('#maths h2')
      if (!howSection || !refColumn || !howHeading || !refHeading) {
        return null
      }
      const columnRect = refColumn.getBoundingClientRect()
      const howRect = howSection.getBoundingClientRect()
      const howH = howHeading.getBoundingClientRect()
      const refH = refHeading.getBoundingClientRect()
      const columnStyle = getComputedStyle(refColumn)
      const padX = parseFloat(columnStyle.paddingLeft) + parseFloat(columnStyle.paddingRight)
      return {
        columnLeft: columnRect.left,
        columnRight: columnRect.right,
        howLeft: howRect.left,
        howRight: howRect.right,
        howTextLeft: howH.left,
        refTextLeft: refH.left,
        howTextRight: howH.right,
        viewportWidth: window.innerWidth,
        columnInnerWidth: columnRect.width - padX,
        howInnerWidth: howRect.width - padX,
      }
    })

    expect(edges, 'expected #how-we-work inside home content column on /').not.toBeNull()
    const tol = 2
    expect(
      Math.abs(edges!.howTextLeft - edges!.refTextLeft),
      'heading left edge mismatch',
    ).toBeLessThanOrEqual(tol)
    expect(edges!.howLeft, '#how-we-work outside main column').toBeGreaterThanOrEqual(
      edges!.columnLeft - tol,
    )
    expect(edges!.howRight, '#how-we-work outside main column').toBeLessThanOrEqual(
      edges!.columnRight + tol,
    )

    const minGutter = 12
    expect(edges!.howTextLeft, 'how-we-work text flush to viewport left').toBeGreaterThanOrEqual(
      minGutter,
    )
    expect(
      edges!.howTextRight,
      'how-we-work text flush to viewport right',
    ).toBeLessThanOrEqual(edges!.viewportWidth - minGutter)
  })
}