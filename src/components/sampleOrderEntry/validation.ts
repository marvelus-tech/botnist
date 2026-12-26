import {
  type OrderFields,
  type SampleOrder,
  orderSubtotal,
  orderTotal,
  lineExtended,
} from './mockOrders'

export type CheckStatus = 'pass' | 'warn' | 'block'

export type ValidationCheck = {
  id: string
  label: string
  status: CheckStatus
  detail: string
}

const PRICE_TOLERANCE = 0.01

export function runValidation(order: SampleOrder, draft: OrderFields): ValidationCheck[] {
  const checks: ValidationCheck[] = []

  const computedSubtotal = orderSubtotal(draft)
  const computedTotal = orderTotal(draft)
  const linesOk = draft.lineItems.every((row) => {
    const ext = lineExtended(row)
    return Number.isFinite(ext) && ext >= 0
  })
  const mathOk =
    linesOk &&
    Number.isFinite(computedTotal) &&
    computedSubtotal + draft.freight + draft.tax === computedTotal

  checks.push({
    id: 'math',
    label: 'Math verified',
    status: mathOk ? 'pass' : 'block',
    detail: mathOk
      ? `${draft.lineItems.length} lines, total ${computedTotal.toFixed(2)} USD`
      : 'Line extensions or total do not add up',
  })

  checks.push({
    id: 'customer',
    label: 'Customer matched',
    status: draft.customer.trim() === order.fields.customer.trim() ? 'pass' : 'warn',
    detail: `Account: ${order.fields.customer}`,
  })

  const unknownSkus = draft.lineItems.filter((row) => !order.catalogSkus.includes(row.part.trim()))
  checks.push({
    id: 'sku',
    label: 'SKU catalog check',
    status: unknownSkus.length ? 'block' : 'pass',
    detail: unknownSkus.length
      ? `Unknown: ${unknownSkus.map((r) => r.part).join(', ')}`
      : 'Every line matched the catalog',
  })

  const priceIssues = draft.lineItems.filter((row) => {
    const catalog = order.catalogUnitPrice[row.part.trim()]
    if (catalog == null) return false
    return Math.abs(row.unitPrice - catalog) > PRICE_TOLERANCE
  })
  checks.push({
    id: 'price',
    label: 'Price variance',
    status: priceIssues.length ? 'block' : 'pass',
    detail: priceIssues.length
      ? `${priceIssues[0].part}: PO shows ${priceIssues[0].unitPrice.toFixed(2)}, catalog ${order.catalogUnitPrice[priceIssues[0].part]?.toFixed(2)}`
      : 'Unit prices match contract',
  })

  checks.push({
    id: 'duplicate',
    label: 'Duplicate PO check',
    status: order.isDuplicatePo ? 'warn' : 'pass',
    detail: order.isDuplicatePo ? 'Same PO number posted in the last 30 days' : 'No recent duplicate',
  })

  return checks
}

export function approveBlocked(checks: ValidationCheck[]): boolean {
  return checks.some((c) => c.status === 'block')
}

export function blockReason(checks: ValidationCheck[]): string | null {
  const blocked = checks.filter((c) => c.status === 'block')
  if (!blocked.length) return null
  return blocked.map((c) => c.label).join(', ')
}