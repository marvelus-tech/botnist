import {
  destinationSteps,
  formatUsd,
  type DestinationKey,
  type OrderFields,
  type SampleOrder,
  orderTotal,
} from './mockOrders'

type Props = {
  order: SampleOrder
  approvedFields: OrderFields
  activeIndex: number
  finished: boolean
  salesOrderId: string
  logRowNumber: number
}

export function PostDestinations({
  order,
  approvedFields,
  activeIndex,
  finished,
  salesOrderId,
  logRowNumber,
}: Props) {
  const total = orderTotal(approvedFields)
  const lineCount = approvedFields.lineItems.length

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {destinationSteps.map((step, index) => {
        const done = finished || index < activeIndex
        const running = !finished && index === activeIndex
        const preview = destinationPreview(step.key, {
          order,
          approvedFields,
          salesOrderId,
          logRowNumber,
          total,
          lineCount,
        })

        return (
          <article
            key={step.key}
            className={`relative rounded-lg border p-4 transition-all duration-300 ${
              done
                ? 'border-emerald-200 bg-emerald-50/80'
                : running
                  ? 'border-gold bg-gold-muted/40 shadow-[0_0_0_1px_var(--color-gold)]'
                  : 'border-line bg-surface'
            }`}
          >
            <header className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-widest text-muted">Step {step.step}</p>
                <h4 className="mt-0.5 font-medium text-ink">{step.label}</h4>
              </div>
              {done ? (
                <span className="font-mono text-[10px] tabular-nums text-emerald-800">{step.durationMs} ms</span>
              ) : running ? (
                <span className="font-mono text-[10px] text-gold-emphasis">Running…</span>
              ) : null}
            </header>
            <p className="mt-3 font-mono text-[11px] leading-relaxed text-ink">{preview}</p>
            {done ? (
              <span className="mt-3 block font-mono text-[10px] uppercase tracking-widest text-muted">
                {previewLinkLabel(step.key)}
              </span>
            ) : null}
          </article>
        )
      })}
    </div>
  )
}

function destinationPreview(
  key: DestinationKey,
  ctx: {
    order: SampleOrder
    approvedFields: OrderFields
    salesOrderId: string
    logRowNumber: number
    total: number
    lineCount: number
  },
): string {
  const { order, approvedFields, salesOrderId, logRowNumber, total, lineCount } = ctx
  switch (key) {
    case 'erp':
      return `${salesOrderId} · ${lineCount} lines · ${formatUsd(total)}`
    case 'crm':
      return `Updated ${approvedFields.customer} · ${order.meta.contactName}`
    case 'folder':
      return `2 files saved (PDF + approved-fields.json)`
    case 'log':
      return `Row ${logRowNumber} added to order-log.xlsx`
    case 'email':
      return `To ${order.meta.contactName} · held in Outbox`
    default:
      return ''
  }
}

function previewLinkLabel(key: DestinationKey): string {
  switch (key) {
    case 'erp':
      return 'Open in ERP'
    case 'crm':
      return 'Open in CRM'
    case 'folder':
      return 'Open folder'
    case 'log':
      return 'Open the log'
    case 'email':
      return 'Open in Outbox'
    default:
      return 'View'
  }
}