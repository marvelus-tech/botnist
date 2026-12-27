import type { DocumentHighlightKey } from './PoDocumentViewer'
import {
  formatUsd,
  lineExtended,
  orderSubtotal,
  orderTotal,
  type LineItem,
  type OrderFields,
  type SampleOrder,
} from './mockOrders'
import type { ValidationCheck } from './validation'
import { ValidationChips } from './ValidationChips'

const DESTINATION_TABS = ['ERP', 'CRM', 'Folder', 'Order log', 'Email'] as const

export type FieldFocus = {
  highlight: DocumentHighlightKey
  highlightLineId: string | null
}

type Props = {
  order: SampleOrder
  draft: OrderFields
  checks: ValidationCheck[]
  approveLocked: boolean
  lockReason: string | null
  onFocusField: (focus: FieldFocus) => void
  onPatch: (field: keyof OrderFields, value: string | number) => void
  onPatchLine: (id: string, field: 'part' | 'qty' | 'unitPrice', value: string) => void
  onApprove: () => void
  posting: boolean
}

export function OrderReviewPanel({
  order,
  draft,
  checks,
  approveLocked,
  lockReason,
  onFocusField,
  onPatch,
  onPatchLine,
  onApprove,
  posting,
}: Props) {
  const sub = orderSubtotal(draft)
  const total = orderTotal(draft)

  return (
    <div className="flex min-h-0 flex-col rounded-lg border border-line bg-surface">
      <header className="border-b border-line px-4 py-4 sm:px-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Review PO {draft.poNumber}</p>
        <p className="mt-1 text-sm text-muted">
          {order.fields.customer} · read from {order.meta.fileName}. Check it, change anything, then approve. Nothing
          writes until you do.
        </p>
        <div className="mt-4">
          <ValidationChips checks={checks} />
        </div>
        <div className="mt-4 flex max-w-full flex-wrap gap-1.5">
          {DESTINATION_TABS.map((tab, i) => (
            <span
              key={tab}
              className={`rounded-md border px-2 py-1 font-mono text-[9px] uppercase tracking-wide ${
                i === 0 ? 'border-ink bg-ink text-paper' : 'border-line bg-surface text-muted'
              }`}
            >
              {tab}
              {i === 0 ? ` · ${draft.lineItems.length} lines` : ''}
            </span>
          ))}
        </div>
      </header>

      <div className="max-h-[32rem] overflow-y-auto px-4 py-4 sm:px-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted">Sales order · {draft.targetErp}</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField
            label="PO number"
            id="po-number"
            value={draft.poNumber}
            onChange={(v) => onPatch('poNumber', v)}
            onFocus={() => onFocusField({ highlight: 'poNumber', highlightLineId: null })}
          />
          <TextField
            label="PO date"
            id="po-date"
            value={draft.poDate}
            onChange={(v) => onPatch('poDate', v)}
            onFocus={() => onFocusField({ highlight: 'poDate', highlightLineId: null })}
          />
          <TextField
            label="Requested ship"
            id="ship-date"
            value={draft.requestedShipDate}
            onChange={(v) => onPatch('requestedShipDate', v)}
            onFocus={() => onFocusField({ highlight: 'requestedShipDate', highlightLineId: null })}
          />
          <TextField
            label="Payment terms"
            id="terms"
            value={draft.paymentTerms}
            onChange={(v) => onPatch('paymentTerms', v)}
            onFocus={() => onFocusField({ highlight: 'paymentTerms', highlightLineId: null })}
          />
          <TextField
            label="Customer"
            id="customer"
            value={draft.customer}
            onChange={(v) => onPatch('customer', v)}
            onFocus={() => onFocusField({ highlight: null, highlightLineId: null })}
            className="sm:col-span-2"
          />
          <TextField
            label="Target ERP"
            id="erp"
            value={draft.targetErp}
            onChange={(v) => onPatch('targetErp', v)}
            onFocus={() => onFocusField({ highlight: 'targetErp', highlightLineId: null })}
          />
          <TextField
            label="Ship street"
            id="ship-street"
            value={draft.shipStreet}
            onChange={(v) => onPatch('shipStreet', v)}
            onFocus={() => onFocusField({ highlight: 'shipTo', highlightLineId: null })}
            className="sm:col-span-2"
          />
          <TextField
            label="City"
            id="ship-city"
            value={draft.shipCity}
            onChange={(v) => onPatch('shipCity', v)}
            onFocus={() => onFocusField({ highlight: 'shipTo', highlightLineId: null })}
          />
          <TextField
            label="State"
            id="ship-state"
            value={draft.shipState}
            onChange={(v) => onPatch('shipState', v)}
            onFocus={() => onFocusField({ highlight: 'shipTo', highlightLineId: null })}
          />
          <TextField
            label="ZIP"
            id="ship-zip"
            value={draft.shipZip}
            onChange={(v) => onPatch('shipZip', v)}
            onFocus={() => onFocusField({ highlight: 'shipTo', highlightLineId: null })}
          />
        </div>

        <LineItemsTable order={order} draft={draft} onFocusField={onFocusField} onPatchLine={onPatchLine} />

        <TotalsBlock draft={draft} sub={sub} total={total} onPatch={onPatch} />
      </div>

      <footer className="flex flex-col gap-3 border-t border-line bg-surface-sunken px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 max-sm:overflow-x-hidden">
        <p className="font-mono text-[11px] tabular-nums text-muted">
          {draft.lineItems.length} lines · {formatUsd(total)}
        </p>
        <div className="flex flex-col items-stretch gap-2 sm:items-end">
          {approveLocked && lockReason ? (
            <p className="text-right text-xs text-red-800" role="status">
              Approve locked until you fix: {lockReason}
            </p>
          ) : null}
          <button
            type="button"
            disabled={approveLocked || posting}
            onClick={onApprove}
            className={`pixel-border inline-flex min-h-11 w-full items-center justify-center px-4 py-3 font-mono text-xs uppercase tracking-widest focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:w-auto sm:px-8 ${
              approveLocked || posting
                ? 'cursor-not-allowed border-line bg-surface-sunken text-muted opacity-80'
                : 'bg-ink text-paper'
            }`}
          >
            {posting ? 'Posting…' : 'Approve & post'}
          </button>
        </div>
      </footer>
    </div>
  )
}

function TextField({
  label,
  id,
  value,
  onChange,
  onFocus,
  className = '',
}: {
  label: string
  id: string
  value: string
  onChange: (v: string) => void
  onFocus: () => void
  className?: string
}) {
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="font-mono text-[10px] uppercase tracking-widest text-muted">
        {label}
      </label>
      <input
        id={id}
        className="input-field mt-1.5 min-w-0 text-sm"
        value={value}
        onFocus={onFocus}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}

function LineItemsTable({
  order,
  draft,
  onFocusField,
  onPatchLine,
}: {
  order: SampleOrder
  draft: OrderFields
  onFocusField: (focus: FieldFocus) => void
  onPatchLine: Props['onPatchLine']
}) {
  return (
    <div className="mt-6 overflow-x-auto rounded-lg border border-line [-webkit-overflow-scrolling:touch]">
      <table className="w-full min-w-[min(100%,36rem)] text-left text-sm sm:min-w-[520px]">
        <caption className="sr-only">Editable line items</caption>
        <thead>
          <tr className="border-b border-line bg-surface-sunken font-mono text-[10px] uppercase tracking-widest text-muted">
            <th className="px-3 py-2" scope="col">
              #
            </th>
            <th className="px-3 py-2" scope="col">
              Part
            </th>
            <th className="px-3 py-2" scope="col">
              Description
            </th>
            <th className="px-3 py-2" scope="col">
              Qty
            </th>
            <th className="px-3 py-2" scope="col">
              Unit
            </th>
            <th className="px-3 py-2" scope="col">
              Unit price
            </th>
            <th className="px-3 py-2 text-right" scope="col">
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          {draft.lineItems.map((row) => (
            <LineRow key={row.id} order={order} row={row} onFocusField={onFocusField} onPatchLine={onPatchLine} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

function LineRow({
  order,
  row,
  onFocusField,
  onPatchLine,
}: {
  order: SampleOrder
  row: LineItem
  onFocusField: (focus: FieldFocus) => void
  onPatchLine: Props['onPatchLine']
}) {
  const catalog = order.catalogUnitPrice[row.part]
  const priceMismatch = catalog != null && Math.abs(row.unitPrice - catalog) > 0.01

  return (
    <tr className="border-b border-line last:border-b-0">
      <td className="px-3 py-2 font-mono text-xs tabular-nums">{row.line}</td>
      <td className="px-3 py-2">
        <input
          aria-label={`Line ${row.line} part`}
          className={`input-field font-mono text-xs ${priceMismatch ? 'gold-highlight' : ''}`}
          value={row.part}
          onFocus={() => onFocusField({ highlight: 'line', highlightLineId: row.id })}
          onChange={(e) => onPatchLine(row.id, 'part', e.target.value)}
        />
      </td>
      <td className="px-3 py-2 text-xs text-muted">{row.description}</td>
      <td className="px-3 py-2">
        <input
          aria-label={`Line ${row.line} quantity`}
          inputMode="numeric"
          className="input-field w-16 font-mono text-xs tabular-nums"
          value={String(row.qty)}
          onFocus={() => onFocusField({ highlight: 'line', highlightLineId: row.id })}
          onChange={(e) => onPatchLine(row.id, 'qty', e.target.value)}
        />
      </td>
      <td className="px-3 py-2 font-mono text-xs">{row.unit}</td>
      <td className="px-3 py-2">
        <input
          aria-label={`Line ${row.line} unit price`}
          className={`input-field w-full min-w-[4.5rem] max-w-[6rem] font-mono text-xs tabular-nums ${priceMismatch ? 'gold-highlight' : ''}`}
          value={String(row.unitPrice)}
          onFocus={() => onFocusField({ highlight: 'line', highlightLineId: row.id })}
          onChange={(e) => onPatchLine(row.id, 'unitPrice', e.target.value)}
        />
        {priceMismatch && catalog != null ? (
          <p className="mt-1 font-mono text-[10px] text-red-800">Catalog: {formatUsd(catalog)}</p>
        ) : null}
      </td>
      <td className="px-3 py-2 text-right font-mono text-xs tabular-nums">{formatUsd(lineExtended(row))}</td>
    </tr>
  )
}

function TotalsBlock({
  draft,
  sub,
  total,
  onPatch,
}: {
  draft: OrderFields
  sub: number
  total: number
  onPatch: Props['onPatch']
}) {
  return (
    <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
      <div className="flex justify-between font-mono text-xs">
        <dt className="text-muted">Subtotal ({draft.lineItems.length} lines)</dt>
        <dd className="tabular-nums">{formatUsd(sub)}</dd>
      </div>
      <div className="flex items-center justify-between gap-4 font-mono text-xs">
        <dt className="text-muted">Freight</dt>
        <dd>
          <input
            aria-label="Freight"
            className="input-field w-28 text-right font-mono text-xs tabular-nums"
            value={String(draft.freight)}
            onChange={(e) => onPatch('freight', Number.parseFloat(e.target.value) || 0)}
          />
        </dd>
      </div>
      <div className="flex items-center justify-between gap-4 font-mono text-xs">
        <dt className="text-muted">Tax</dt>
        <dd>
          <input
            aria-label="Tax"
            className="input-field w-28 text-right font-mono text-xs tabular-nums"
            value={String(draft.tax)}
            onChange={(e) => onPatch('tax', Number.parseFloat(e.target.value) || 0)}
          />
        </dd>
      </div>
      <div className="flex justify-between border-t border-line pt-2 font-display text-2xl text-emerald-800">
        <dt>Total</dt>
        <dd className="font-mono text-xl tabular-nums">{formatUsd(total)}</dd>
      </div>
    </dl>
  )
}