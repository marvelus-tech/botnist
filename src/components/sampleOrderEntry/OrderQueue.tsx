import { formatUsd, orderTotal, type SampleOrder } from './mockOrders'

type Props = {
  orders: SampleOrder[]
  draftsTotal: Record<string, number>
  selectedId: string
  completedIds: Set<string>
  flaggedIds: Set<string>
  onSelect: (id: string) => void
}

export function OrderQueue({ orders, draftsTotal, selectedId, completedIds, flaggedIds, onSelect }: Props) {
  return (
    <aside className="flex h-full flex-col border-t border-line lg:border-t-0 lg:border-l lg:border-line">
      <div className="border-b border-line px-4 py-3">
        <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Order inbox</h3>
        <p className="mt-1 text-sm text-ink">
          {orders.length} POs · {orders.filter((o) => !completedIds.has(o.id)).length} open
        </p>
      </div>
      <ul className="max-h-[28rem] flex-1 overflow-y-auto lg:max-h-none">
        {orders.map((order) => {
          const selected = order.id === selectedId
          const done = completedIds.has(order.id)
          const flagged = flaggedIds.has(order.id)
          const total = draftsTotal[order.id] ?? orderTotal(order.fields)

          return (
            <li key={order.id}>
              <button
                type="button"
                onClick={() => onSelect(order.id)}
                className={`flex w-full gap-3 border-b border-line px-4 py-3 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink ${
                  selected ? 'bg-gold-muted/60' : 'bg-surface hover:bg-surface-sunken'
                }`}
              >
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line-strong bg-paper font-mono text-[11px] font-medium"
                  aria-hidden
                >
                  {order.meta.contactInitials}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-start justify-between gap-2">
                    <span className="truncate text-sm font-medium text-ink">{order.meta.contactName}</span>
                    <span className="shrink-0 font-mono text-[10px] text-muted">{order.meta.receivedLabel}</span>
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-muted">{order.meta.headline}</span>
                  <span className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[10px] text-muted">
                    <span>
                      {order.meta.fileName} · {order.meta.pages}p
                    </span>
                    <span className="tabular-nums text-ink">{formatUsd(total)}</span>
                    {done ? (
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-emerald-900">
                        Done
                      </span>
                    ) : flagged ? (
                      <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-red-900">
                        Flagged
                      </span>
                    ) : (
                      <span className="rounded-full border border-line-strong bg-paper px-2 py-0.5 text-muted">
                        New
                      </span>
                    )}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </aside>
  )
}