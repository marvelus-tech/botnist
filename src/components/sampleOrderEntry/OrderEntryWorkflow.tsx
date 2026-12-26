import { useCallback, useEffect, useId, useMemo, useReducer, useRef, useState, type ReactNode } from 'react'
import {
  SAMPLE_OPERATOR,
  cloneFields,
  destinationSteps,
  formatUsd,
  orderTotal,
  sampleOrders,
  type OrderFields,
  type SampleOrder,
} from './mockOrders'
import { OrderQueue } from './OrderQueue'
import { OrderReviewPanel, type FieldFocus } from './OrderReviewPanel'
import { PoDocumentViewer } from './PoDocumentViewer'
import { PostDestinations } from './PostDestinations'
import { RunLogPanel, type RunLogEntry } from './RunLogPanel'
import { approveBlocked, blockReason, runValidation } from './validation'

type Phase = 'review' | 'posting' | 'done'

type CompletedMeta = {
  salesOrderId: string
  logRowNumber: number
  approved: OrderFields
}

type State = {
  selectedId: string
  drafts: Record<string, OrderFields>
  completed: Record<string, CompletedMeta>
  phase: Phase
  postingIndex: number
  salesOrderId: string | null
  logRowNumber: number | null
  approvedForPost: OrderFields | null
}

type Action =
  | { type: 'select'; id: string }
  | { type: 'patch'; id: string; field: keyof OrderFields; value: string | number }
  | { type: 'patch-line'; id: string; lineId: string; field: 'part' | 'qty' | 'unitPrice'; value: string }
  | { type: 'start-post'; approved: OrderFields; salesOrderId: string; logRowNumber: number }
  | { type: 'advance-post' }
  | { type: 'finish-post'; meta: CompletedMeta }
  | { type: 'reset-posting' }

function buildInitialDrafts(): Record<string, OrderFields> {
  return Object.fromEntries(sampleOrders.map((o) => [o.id, cloneFields(o.fields)]))
}

function composeShipTo(draft: OrderFields): string {
  return [draft.customer, draft.shipStreet, `${draft.shipCity}, ${draft.shipState} ${draft.shipZip}`]
    .filter(Boolean)
    .join('\n')
}

function applyShipPatch(draft: OrderFields, field: keyof OrderFields): OrderFields {
  const shipFields: (keyof OrderFields)[] = ['shipStreet', 'shipCity', 'shipState', 'shipZip', 'customer']
  if (!shipFields.includes(field)) return draft
  return { ...draft, shipTo: composeShipTo(draft) }
}

function salesOrderIdForIndex(index: number): string {
  return `SO-${10480 + index}`
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'select': {
      const completed = state.completed[action.id]
      if (completed) {
        return {
          ...state,
          selectedId: action.id,
          phase: 'done',
          postingIndex: destinationSteps.length,
          approvedForPost: completed.approved,
          salesOrderId: completed.salesOrderId,
          logRowNumber: completed.logRowNumber,
        }
      }
      return {
        ...state,
        selectedId: action.id,
        phase: 'review',
        postingIndex: 0,
        approvedForPost: null,
        salesOrderId: null,
        logRowNumber: null,
      }
    }
    case 'patch': {
      const current = state.drafts[action.id]
      if (!current) return state
      const next = applyShipPatch({ ...current, [action.field]: action.value }, action.field)
      return { ...state, drafts: { ...state.drafts, [action.id]: next } }
    }
    case 'patch-line': {
      const current = state.drafts[action.id]
      if (!current) return state
      const lineItems = current.lineItems.map((row) => {
        if (row.id !== action.lineId) return row
        if (action.field === 'qty') {
          const qty = Number.parseInt(action.value, 10)
          return { ...row, qty: Number.isFinite(qty) ? qty : row.qty }
        }
        if (action.field === 'unitPrice') {
          const price = Number.parseFloat(action.value)
          return { ...row, unitPrice: Number.isFinite(price) ? price : row.unitPrice }
        }
        return { ...row, part: action.value }
      })
      return { ...state, drafts: { ...state.drafts, [action.id]: { ...current, lineItems } } }
    }
    case 'start-post':
      return {
        ...state,
        phase: 'posting',
        postingIndex: 0,
        approvedForPost: action.approved,
        salesOrderId: action.salesOrderId,
        logRowNumber: action.logRowNumber,
        drafts: { ...state.drafts, [state.selectedId]: action.approved },
      }
    case 'advance-post':
      return { ...state, postingIndex: state.postingIndex + 1 }
    case 'finish-post':
      return {
        ...state,
        phase: 'done',
        postingIndex: destinationSteps.length,
        completed: {
          ...state.completed,
          [state.selectedId]: action.meta,
        },
      }
    case 'reset-posting':
      return { ...state, phase: 'review', postingIndex: 0 }
    default:
      return state
  }
}

function logTimestamp(): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date())
}

function nextRunId(): string {
  return `RF-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
}

let logRowCounter = 7

export function OrderEntryWorkflow() {
  const headingId = useId()
  const runIdRef = useRef(nextRunId())
  const [runLog, setRunLog] = useState<RunLogEntry[]>([])
  const [focus, setFocus] = useState<FieldFocus>({ highlight: null, highlightLineId: null })
  const [docZoom, setDocZoom] = useState(1)

  const [state, dispatch] = useReducer(reducer, undefined, () => ({
    selectedId: sampleOrders[0].id,
    drafts: buildInitialDrafts(),
    completed: {} as Record<string, CompletedMeta>,
    phase: 'review' as Phase,
    postingIndex: 0,
    approvedForPost: null,
    salesOrderId: null,
    logRowNumber: null,
  }))

  const appendLog = useCallback((message: string) => {
    setRunLog((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${prev.length}`,
        at: logTimestamp(),
        runId: runIdRef.current,
        message,
      },
    ])
  }, [])

  useEffect(() => {
    appendLog('Sample order desk opened (mock data only)')
  }, [appendLog])

  const selectedOrder = sampleOrders.find((o) => o.id === state.selectedId) ?? sampleOrders[0]
  const draft = state.drafts[state.selectedId] ?? selectedOrder.fields
  const checks = useMemo(() => runValidation(selectedOrder, draft), [selectedOrder, draft])
  const locked = approveBlocked(checks)
  const lockReasonText = blockReason(checks)

  const flaggedIds = useMemo(() => {
    const ids = new Set<string>()
    for (const order of sampleOrders) {
      const d = state.drafts[order.id] ?? order.fields
      if (approveBlocked(runValidation(order, d))) ids.add(order.id)
    }
    return ids
  }, [state.drafts])

  const draftsTotal = useMemo(() => {
    const map: Record<string, number> = {}
    for (const order of sampleOrders) {
      map[order.id] = orderTotal(state.drafts[order.id] ?? order.fields)
    }
    return map
  }, [state.drafts])

  const completedIds = useMemo(() => new Set(Object.keys(state.completed)), [state.completed])

  const selectOrder = useCallback(
    (id: string) => {
      dispatch({ type: 'select', id })
      setFocus({ highlight: null, highlightLineId: null })
      const order = sampleOrders.find((o) => o.id === id)
      if (order) {
        appendLog(`Queue: opened ${order.meta.headline} (${order.meta.fileName})`)
      }
    },
    [appendLog],
  )

  const handleApprove = useCallback(() => {
    if (locked) return
    const orderIndex = sampleOrders.findIndex((o) => o.id === state.selectedId)
    const salesOrderId = salesOrderIdForIndex(orderIndex)
    const logRow = logRowCounter++
    const approved = cloneFields(draft)
    appendLog(`${SAMPLE_OPERATOR} approved PO ${draft.poNumber}`)
    appendLog(`Checks passed for PO ${draft.poNumber} (sample)`)
    dispatch({ type: 'start-post', approved, salesOrderId, logRowNumber: logRow })
  }, [appendLog, draft, locked, state.selectedId])

  useEffect(() => {
    if (state.phase !== 'posting' || !state.approvedForPost) return
    if (state.postingIndex >= destinationSteps.length) {
      appendLog(`Done: PO ${state.approvedForPost.poNumber} reached all five destinations`)
      dispatch({
        type: 'finish-post',
        meta: {
          approved: state.approvedForPost,
          salesOrderId: state.salesOrderId ?? salesOrderIdForIndex(0),
          logRowNumber: state.logRowNumber ?? 0,
        },
      })
      return
    }

    const step = destinationSteps[state.postingIndex]
    const approved = state.approvedForPost
    const timer = window.setTimeout(() => {
      const messages: Record<string, string> = {
        erp: `ERP: draft ${state.salesOrderId} created (${approved.lineItems.length} lines, ${formatUsd(orderTotal(approved))})`,
        crm: `CRM: logged activity for ${approved.customer}`,
        folder: `Folder: saved PO-${approved.poNumber}.pdf and approved-fields.json`,
        log: `Order log: row ${state.logRowNumber} added (order-log.xlsx rebuilt)`,
        email: `Email: confirmation to ${selectedOrder.meta.fromEmail} held in Outbox`,
      }
      appendLog(messages[step.key] ?? step.label)
      dispatch({ type: 'advance-post' })
    }, Math.max(step.durationMs, 50))

    return () => window.clearTimeout(timer)
  }, [
    appendLog,
    selectedOrder.meta.fromEmail,
    state.approvedForPost,
    state.logRowNumber,
    state.phase,
    state.postingIndex,
    state.salesOrderId,
  ])

  const showReview = state.phase === 'review'
  const showDestinations = state.phase === 'posting' || state.phase === 'done'
  const approvedSnapshot = state.approvedForPost

  return (
    <section className="mt-10" aria-labelledby={headingId}>
      <h2 id={headingId} className="sr-only">
        Sample order desk workflow
      </h2>

      <DeskShell>
        <DeskTopBar />
        <PageHeader />

        <DeskGrid threeColumn={showReview}>
          {showReview ? (
            <>
              <div className="col-span-full border-b border-line px-4 py-3 sm:px-6">
                <QueueSummary order={selectedOrder} draft={draft} />
              </div>
              <div className="flex min-w-0 flex-col gap-2 border-b border-line p-4 sm:p-6 xl:border-b-0 xl:border-r">
                <DocToolbar zoom={docZoom} onZoom={setDocZoom} />
                <PoDocumentViewer
                  order={selectedOrder}
                  fields={draft}
                  highlight={focus.highlight}
                  highlightLineId={focus.highlightLineId}
                  zoom={docZoom}
                />
              </div>
              <div className="min-w-0 border-b border-line p-4 sm:p-6 xl:border-b-0 xl:border-r">
                <OrderReviewPanel
                  order={selectedOrder}
                  draft={draft}
                  checks={checks}
                  approveLocked={locked}
                  lockReason={lockReasonText}
                  onFocusField={setFocus}
                  onPatch={(field, value) => dispatch({ type: 'patch', id: state.selectedId, field, value })}
                  onPatchLine={(lineId, field, value) =>
                    dispatch({ type: 'patch-line', id: state.selectedId, lineId, field, value })
                  }
                  onApprove={handleApprove}
                  posting={state.phase === 'posting'}
                />
              </div>
            </>
          ) : (
            <div className="min-w-0 p-4 sm:p-6">
              {showDestinations && approvedSnapshot ? (
                <DoneHeader order={selectedOrder} draft={approvedSnapshot} phase={state.phase} />
              ) : null}

              {showDestinations && approvedSnapshot ? (
                <div className="mt-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Destinations</p>
                  <div className="mt-4">
                    <PostDestinations
                      order={selectedOrder}
                      approvedFields={approvedSnapshot}
                      activeIndex={state.postingIndex}
                      finished={state.phase === 'done'}
                      salesOrderId={state.salesOrderId ?? salesOrderIdForIndex(0)}
                      logRowNumber={state.logRowNumber ?? 0}
                    />
                  </div>
                </div>
              ) : null}
            </div>
          )}

          <OrderQueue
            orders={sampleOrders}
            draftsTotal={draftsTotal}
            selectedId={state.selectedId}
            completedIds={completedIds}
            flaggedIds={flaggedIds}
            onSelect={selectOrder}
          />
        </DeskGrid>

        <RunLogPanel entries={runLog} />
      </DeskShell>
    </section>
  )
}

function DeskShell({ children }: { children: ReactNode }) {
  return (
    <div className="surface-card overflow-hidden shadow-[0_16px_48px_rgba(10,10,10,0.08)]">{children}</div>
  )
}

function DeskGrid({ children, threeColumn }: { children: ReactNode; threeColumn?: boolean }) {
  const gridClass = threeColumn
    ? 'grid grid-cols-1 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)_minmax(16.25rem,18.75rem)]'
    : 'grid grid-cols-1 lg:grid-cols-[1fr_minmax(16.25rem,18.75rem)]'

  return <div className={gridClass}>{children}</div>
}

function DeskTopBar() {
  const tabs = ['Pipeline', 'Queue', 'Colubris ERP', 'CRM', 'Folders', 'Order log', 'Outbox', 'Activity']
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface-sunken px-4 py-3 sm:px-5">
      <div>
        <p className="font-display text-lg leading-none">Order desk</p>
        <p className="mt-0.5 font-mono text-[10px] uppercase tracking-widest text-muted">Colubris Industrial · sample</p>
      </div>
      <nav aria-label="Sample desk sections" className="hidden flex-wrap gap-1 md:flex">
        {tabs.map((tab, i) => (
          <span
            key={tab}
            className={`rounded-md px-2 py-1 font-mono text-[9px] uppercase tracking-wide ${
              i === 0 ? 'bg-ink text-paper' : 'text-muted'
            }`}
          >
            {tab}
            {tab === 'Outbox' ? ' · 1' : ''}
          </span>
        ))}
      </nav>
      <p className="font-mono text-[10px] text-muted">{SAMPLE_OPERATOR}</p>
    </div>
  )
}

function PageHeader() {
  return (
    <div className="border-b border-line px-4 py-5 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h3 className="font-display text-2xl text-balance sm:text-3xl">Customer POs</h3>
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted">Uploads this hour · 1 of 50</p>
      </div>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
        The system reads the PDF. Plain code checks it. A person approves. Then it lands in all five places. Mock data
        only; nothing leaves this page.
      </p>
    </div>
  )
}

function DocToolbar({ zoom, onZoom }: { zoom: number; onZoom: (z: number) => void }) {
  return (
    <div className="flex justify-end gap-2">
      <button
        type="button"
        className="rounded border border-line bg-surface px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-ink"
        onClick={() => onZoom(Math.max(0.85, zoom - 0.05))}
      >
        Zoom out
      </button>
      <button
        type="button"
        className="rounded border border-line bg-surface px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-ink"
        onClick={() => onZoom(Math.min(1.15, zoom + 0.05))}
      >
        Zoom in
      </button>
    </div>
  )
}

function QueueSummary({ order, draft }: { order: SampleOrder; draft: OrderFields }) {
  return (
    <div className="rounded-lg border border-line bg-surface-sunken/50 px-4 py-3">
      <p className="font-mono text-[10px] uppercase tracking-widest text-muted">This order</p>
      <p className="mt-1 text-sm font-medium">
        PO {draft.poNumber} · {order.fields.customer} · {formatUsd(orderTotal(draft))}
      </p>
      <p className="mt-1 text-xs text-muted">
        From {order.meta.contactName} &lt;{order.meta.fromEmail}&gt; · {order.meta.fileName}
      </p>
    </div>
  )
}

function DoneHeader({
  order,
  draft,
  phase,
}: {
  order: SampleOrder
  draft: OrderFields
  phase: Phase
}) {
  return (
    <div className="rounded-lg border border-emerald-200 bg-emerald-50/80 px-4 py-3">
      <p className="font-mono text-[10px] uppercase tracking-widest text-emerald-900">Operator checkpoint</p>
      <p className="mt-1 text-sm font-medium text-emerald-950">
        Approved by {SAMPLE_OPERATOR} · {phase === 'done' ? 'Posted to all 5 places' : 'Posting…'}
      </p>
      <p className="mt-1 font-mono text-[11px] text-emerald-900">
        PO {draft.poNumber} · {formatUsd(orderTotal(draft))} · read in {order.extractionSeconds}s (sample)
      </p>
    </div>
  )
}