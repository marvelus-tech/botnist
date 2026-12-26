import type { ReactNode } from 'react'
import {
  type LineItem,
  type OrderFields,
  type SampleOrder,
  formatUsd,
  lineExtended,
  orderSubtotal,
  orderTotal,
} from './mockOrders'

export type DocumentHighlightKey =
  | 'poNumber'
  | 'poDate'
  | 'requestedShipDate'
  | 'paymentTerms'
  | 'shipTo'
  | 'targetErp'
  | 'line'
  | null

type Props = {
  order: SampleOrder
  fields: OrderFields
  highlight: DocumentHighlightKey
  highlightLineId: string | null
  zoom: number
}

export function PoDocumentViewer({ order, fields, highlight, highlightLineId, zoom }: Props) {
  const sub = orderSubtotal(fields)
  const total = orderTotal(fields)
  const shared = { fields, highlight, highlightLineId, sub, total }

  let body: ReactNode
  switch (order.layout) {
    case 'fax-scan':
      body = <FaxScanDocument order={order} {...shared} />
      break
    case 'distributor-rush':
      body = <RushEmailDocument {...shared} />
      break
    case 'construction-multiline':
      body = <ConstructionDocument {...shared} />
      break
    case 'field-service':
      body = <FieldServiceDocument {...shared} />
      break
    default:
      body = <StandardManufacturerDocument {...shared} />
  }

  return (
    <div className="flex h-full min-h-[22rem] flex-col rounded-lg border border-line bg-[color-mix(in_srgb,var(--color-ink)_4%,var(--color-surface))]">
      <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2">
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted">Source PO</p>
        <span className="font-mono text-[10px] tabular-nums text-muted" aria-live="polite">
          {Math.round(zoom * 100)}%
        </span>
      </div>
      <div className="flex-1 overflow-auto p-3 sm:p-4">
        <div
          className="mx-auto w-full min-w-0 max-w-full origin-top transition-transform duration-200 motion-reduce:transition-none"
          style={{ transform: `scale(${zoom})` }}
        >
          {body}
        </div>
      </div>
    </div>
  )
}

type DocProps = {
  fields: OrderFields
  highlight: DocumentHighlightKey
  highlightLineId: string | null
  sub: number
  total: number
}

function highlightClass(key: DocumentHighlightKey, active: DocumentHighlightKey, extra = ''): string {
  const on = active === key ? 'bg-gold-muted ring-1 ring-gold' : ''
  return [extra, on, 'rounded-sm transition-colors duration-150'].filter(Boolean).join(' ')
}

function lineHighlightClass(id: string, highlightLineId: string | null): string {
  return highlightLineId === id ? 'bg-gold-muted ring-1 ring-inset ring-gold' : ''
}

function StandardManufacturerDocument({ fields, highlight, highlightLineId, sub, total }: DocProps) {
  return (
    <article
      className="border border-[color-mix(in_srgb,var(--color-ink)_10%,transparent)] bg-[#fdfcfa] p-5 font-mono text-[10px] leading-relaxed text-ink shadow-[0_8px_28px_-8px_rgba(10,10,10,0.12)] sm:p-6 sm:text-[11px]"
      aria-label={`Purchase order ${fields.poNumber}`}
    >
      <header className="flex items-start justify-between border-b-2 border-ink pb-3">
        <div>
          <p className="font-display text-lg tracking-tight sm:text-xl">{fields.customer}</p>
          <p className="mt-1 text-[9px] uppercase tracking-[0.2em] text-muted">Standard purchase order</p>
        </div>
        <div className={highlightClass('poNumber', highlight, 'px-2 py-1 text-right')}>
          <p className="text-muted">PO #</p>
          <p className="text-sm font-medium">{fields.poNumber}</p>
        </div>
      </header>
      <DocMetaGrid fields={fields} highlight={highlight} />
      <p className="mt-3 text-muted">Ship to</p>
      <p className={`mt-0.5 whitespace-pre-line ${highlightClass('shipTo', highlight, 'inline-block px-1')}`}>
        {fields.shipTo}
      </p>
      <LineTable fields={fields} highlightLineId={highlightLineId} />
      <TotalsFooter fields={fields} sub={sub} total={total} />
    </article>
  )
}

function DocMetaGrid({ fields, highlight }: { fields: OrderFields; highlight: DocumentHighlightKey }) {
  return (
    <div className="mt-3 grid grid-cols-2 gap-3 text-[10px]">
      <div className={highlightClass('poDate', highlight, 'p-1')}>
        <span className="text-muted">Date </span>
        {fields.poDate}
      </div>
      <div className={highlightClass('requestedShipDate', highlight, 'p-1')}>
        <span className="text-muted">Ship </span>
        {fields.requestedShipDate}
      </div>
      <div className={highlightClass('paymentTerms', highlight, 'p-1')}>
        <span className="text-muted">Terms </span>
        {fields.paymentTerms}
      </div>
    </div>
  )
}

function LineTable({ fields, highlightLineId }: { fields: OrderFields; highlightLineId: string | null }) {
  return (
    <table className="mt-4 w-full border-collapse text-left">
      <thead>
        <tr className="border-b border-line text-muted">
          <th className="py-1 pr-2 font-normal">Line</th>
          <th className="py-1 pr-2 font-normal">Description</th>
          <th className="py-1 pr-2 font-normal">Qty</th>
          <th className="py-1 pr-2 font-normal">Unit</th>
          <th className="py-1 pr-2 font-normal">Price</th>
          <th className="py-1 font-normal">Ext</th>
        </tr>
      </thead>
      <tbody>
        {fields.lineItems.map((row) => (
          <tr key={row.id} className={`border-b border-line/80 ${lineHighlightClass(row.id, highlightLineId)}`}>
            <td className="py-1 pr-2">{row.line}</td>
            <td className="py-1 pr-2">
              <span className="font-medium">{row.part}</span>
              <br />
              <span className="text-muted">{row.description}</span>
            </td>
            <td className="py-1 pr-2 tabular-nums">{row.qty}</td>
            <td className="py-1 pr-2">{row.unit}</td>
            <td className="py-1 pr-2 tabular-nums">{formatUsd(row.unitPrice)}</td>
            <td className="py-1 tabular-nums">{formatUsd(lineExtended(row))}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function TotalsFooter({ fields, sub, total }: { fields: OrderFields; sub: number; total: number }) {
  return (
    <footer className="mt-3 border-t border-line pt-2 text-right text-[10px]">
      <p>Subtotal {formatUsd(sub)}</p>
      <p>Freight {formatUsd(fields.freight)}</p>
      <p className="mt-1 text-sm font-medium">Total {formatUsd(total)} USD</p>
    </footer>
  )
}

function RushEmailDocument({ fields, highlight, highlightLineId, total }: DocProps) {
  return (
    <article className="overflow-hidden border border-line bg-surface shadow-[0_8px_28px_-8px_rgba(10,10,10,0.1)]">
      <div className="bg-surface-sunken px-4 py-3 text-[10px]">
        <p className="text-muted">Subject: URGENT PO {fields.poNumber}</p>
        <p className="mt-1 text-ink">Please confirm receipt. Need material on site Monday.</p>
      </div>
      <div className="border-t border-line bg-[#fdfcfa] p-4 font-mono text-[10px] sm:text-[11px]">
        <p className="font-mono text-[9px] uppercase tracking-widest text-amber-800">Rush · ship by {fields.requestedShipDate}</p>
        <p className="mt-2 font-display text-base">{fields.customer}</p>
        <p className={`mt-2 ${highlightClass('poNumber', highlight, 'inline-block px-1')}`}>PO {fields.poNumber}</p>
        <p
          className={`mt-2 whitespace-pre-line text-muted ${highlightClass('shipTo', highlight, 'inline-block px-1 text-ink')}`}
        >
          {fields.shipTo}
        </p>
        <ul className="mt-3 space-y-2 border-t border-line pt-3">
          {fields.lineItems.map((row) => (
            <li key={row.id} className={`flex justify-between gap-2 ${lineHighlightClass(row.id, highlightLineId)}`}>
              <span>
                {row.qty} {row.unit} · {row.part}
              </span>
              <span className="tabular-nums">{formatUsd(lineExtended(row))}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-right font-medium">Total {formatUsd(total)}</p>
      </div>
    </article>
  )
}

function ConstructionDocument({ fields, highlight, highlightLineId, total }: DocProps) {
  return (
    <article className="border-2 border-ink bg-[#fdfcfa] p-4 font-mono text-[9px] sm:text-[10px]">
      <div className="flex justify-between border-b border-ink pb-2">
        <p className="font-display text-base">Keystone Build Partners</p>
        <span className={highlightClass('poNumber', highlight, 'px-1')}>PO {fields.poNumber}</span>
      </div>
      <p className={`mt-2 ${highlightClass('shipTo', highlight, 'inline-block px-1')}`}>{fields.shipTo}</p>
      <table className="mt-3 w-full">
        <thead>
          <tr className="border-b border-line text-muted">
            <th className="text-left font-normal">SKU</th>
            <th className="text-right font-normal">Qty</th>
            <th className="text-right font-normal">Ext</th>
          </tr>
        </thead>
        <tbody>
          {fields.lineItems.map((row) => (
            <tr key={row.id} className={lineHighlightClass(row.id, highlightLineId)}>
              <td className="py-0.5">{row.part}</td>
              <td className="py-0.5 text-right tabular-nums">{row.qty}</td>
              <td className="py-0.5 text-right tabular-nums">{formatUsd(lineExtended(row))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-right text-[10px]">
        {fields.lineItems.length} lines · {formatUsd(total)}
      </p>
    </article>
  )
}

function FieldServiceDocument({ fields, highlight, highlightLineId, total }: DocProps) {
  return (
    <article className="rounded-md border border-line bg-[#fdfcfa] p-4 font-mono text-[10px]">
      <p className="font-display text-lg">{fields.customer}</p>
      <p className="mt-1 text-muted">Field purchase · van stock replenishment</p>
      <dl className="mt-3 grid grid-cols-2 gap-2">
        <div className={highlightClass('poNumber', highlight, 'p-1')}>
          <dt className="text-muted">PO</dt>
          <dd>{fields.poNumber}</dd>
        </div>
        <div className={highlightClass('requestedShipDate', highlight, 'p-1')}>
          <dt className="text-muted">Need by</dt>
          <dd>{fields.requestedShipDate}</dd>
        </div>
      </dl>
      {fields.lineItems.map((row) => (
        <FieldServiceLine key={row.id} row={row} highlightLineId={highlightLineId} />
      ))}
      <p className="mt-3 border-t border-line pt-2 text-right font-medium">{formatUsd(total)}</p>
    </article>
  )
}

function FieldServiceLine({ row, highlightLineId }: { row: LineItem; highlightLineId: string | null }) {
  return (
    <div className={`mt-2 flex justify-between border-b border-line/60 pb-1 ${lineHighlightClass(row.id, highlightLineId)}`}>
      <span>
        {row.part} · {row.description}
      </span>
      <span className="tabular-nums">
        {row.qty} × {formatUsd(row.unitPrice)}
      </span>
    </div>
  )
}

function FaxScanDocument({
  order,
  fields,
  highlight,
  highlightLineId,
  total,
}: DocProps & { order: SampleOrder }) {
  return (
    <article
      className="relative overflow-hidden border border-line bg-[#e8e4dc] p-2 shadow-inner"
      aria-label={`Scanned purchase order ${fields.poNumber}`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.15) 2px, rgba(0,0,0,0.15) 3px)',
        }}
        aria-hidden
      />
      <div className="-rotate-1 bg-[#fdfcfa] p-4 font-mono text-[9px] text-ink shadow-[0_2px_12px_rgba(10,10,10,0.15)] motion-reduce:rotate-0 sm:text-[10px]">
        <p className="font-display text-base opacity-90">{fields.customer}</p>
        <p className="mt-1 text-muted">FAX · received {order.meta.receivedLabel}</p>
        <p className={`mt-3 ${highlightClass('poNumber', highlight, 'inline-block px-1')}`}>PO #{fields.poNumber}</p>
        <table className="mt-3 w-full border-collapse">
          <tbody>
            {fields.lineItems.map((row) => (
              <tr key={row.id} className={`border-b border-dashed border-line ${lineHighlightClass(row.id, highlightLineId)}`}>
                <td className="py-1 pr-2">{row.part}</td>
                <td className="py-1 pr-2 tabular-nums">{row.qty}</td>
                <td className="py-1 tabular-nums">@ {row.unitPrice.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-right text-[10px]">Total {formatUsd(total)}</p>
        <p className="mt-4 font-display text-lg opacity-60">Signed: D. Bullock</p>
      </div>
    </article>
  )
}