import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { assertNoPricingOrPromoLeak } from '../server/backOfficeAudit/compliance.js'
import {
  auditCompanyUrl,
  compareErpFit,
  estimateWorkflowHours,
  getAssessmentDetails,
} from '../server/backOfficeAudit/tools.js'
import { normalizeCompanyUrl } from '../server/backOfficeAudit/urlNormalize.js'

describe('MCP tools', () => {
  it('audit_company_url rejects localhost safely', async () => {
    const result = await auditCompanyUrl({ url: 'http://localhost/admin' })
    assert.match(result.text, /not allowed|did not/i)
    assertNoPricingOrPromoLeak(result.text)
  })

  it('audit_company_url handles blocked sites without throwing', async () => {
    const normalized = await normalizeCompanyUrl('https://blocked-example-corp.com')
    assert.equal(normalized.ok, true)
    if (!normalized.ok) return

    const fetchImpl = async () =>
      new Response('Forbidden', { status: 403, headers: { 'Content-Type': 'text/html' } })

    const result = await auditCompanyUrl({ url: 'https://blocked-example-corp.com' }, fetchImpl)
    const structured = result.structured as { mode?: string; confidence?: string }
    assert.ok(structured.mode === 'limited read' || structured.mode === 'partial read')
    assert.equal(result.text.includes('isError'), false)
    assertNoPricingOrPromoLeak(result.text)
    assert.match(result.text, /botnist\.com\/assessment/)
  })

  it('audit_company_url scores deterministic HTML fixture', async () => {
    const html = `<!doctype html><html><head><title>Acme Wholesale Distributor</title></head><body>
      <p>We are a wholesale distributor for manufacturers.</p>
      <a href="/order-form.pdf">Download order form</a>
      <p>Email your PO to orders@acme.com</p>
      <a href="/careers">Careers</a><p>Order entry clerk opening</p>
      </body></html>`

    const fetchImpl = async (url: string) => {
      if (url.includes('robots.txt')) return new Response('User-agent: *\nDisallow:', { status: 200 })
      return new Response(html, { status: 200, headers: { 'Content-Type': 'text/html' } })
    }

    const result = await auditCompanyUrl({ url: 'https://acme-distributor.com' }, fetchImpl)
    const structured = result.structured as { backOfficePaperworkScore?: number }
    assert.ok((structured.backOfficePaperworkScore ?? 0) > 20)
    assertNoPricingOrPromoLeak(result.text)
  })

  it('estimate_workflow_hours uses transparent formula', () => {
    const result = estimateWorkflowHours({
      workflow: 'customer_po_entry',
      items_per_week: 100,
      minutes_per_item: 8,
    })
    const structured = result.structured as { hoursPerWeek?: number; formula?: string }
    assert.equal(structured.hoursPerWeek, 13.3)
    assert.match(structured.formula ?? '', /minutes/)
    assertNoPricingOrPromoLeak(result.text)
  })

  it('compare_erp_fit returns Epicor guide without pricing', () => {
    const result = compareErpFit({ erp: 'Epicor', workflow: 'customer_po_entry' })
    assert.match(result.text, /epicor/i)
    assert.match(result.text, /botnist\.com\/order-entry/)
    assertNoPricingOrPromoLeak(result.text)
  })

  it('get_assessment_details links to assessment without price text', () => {
    const result = getAssessmentDetails()
    assert.match(result.text, /botnist\.com\/assessment/)
    assertNoPricingOrPromoLeak(result.text)
  })
})