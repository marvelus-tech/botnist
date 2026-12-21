import { useCallback, useId, useReducer, useState } from 'react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import {
  flaggedFieldId,
  initialMockOrder,
  sampleTiming,
  type OrderFields,
} from './mockOrder'
import { MockPoPreview } from './MockPoPreview'
import { useStepAutoplay } from './useStepAutoplay'

const STEPS = [
  { id: 1, label: 'Order arrives' },
  { id: 2, label: 'Details read' },
  { id: 3, label: 'Team reviews' },
  { id: 4, label: 'Approved' },
] as const

type StepId = (typeof STEPS)[number]['id']

type WorkflowState = {
  step: StepId
  maxReached: StepId
  draft: OrderFields
  approvedSnapshot: OrderFields | null
  sentBack: boolean
}

type Action =
  | { type: 'go'; step: StepId }
  | { type: 'next' }
  | { type: 'patch'; field: keyof OrderFields; value: string }
  | { type: 'patch-line'; id: string; field: 'part' | 'qty' | 'price'; value: string }
  | { type: 'approve' }
  | { type: 'send-back' }

function reducer(state: WorkflowState, action: Action): WorkflowState {
  switch (action.type) {
    case 'go': {
      if (action.step > state.maxReached) return state
      return { ...state, step: action.step, sentBack: false }
    }
    case 'next': {
      const next = Math.min(4, state.step + 1) as StepId
      return {
        ...state,
        step: next,
        maxReached: Math.max(state.maxReached, next) as StepId,
        sentBack: false,
      }
    }
    case 'patch':
      return {
        ...state,
        draft: { ...state.draft, [action.field]: action.value },
      }
    case 'patch-line':
      return {
        ...state,
        draft: {
          ...state.draft,
          lineItems: state.draft.lineItems.map((row) =>
            row.id === action.id ? { ...row, [action.field]: action.value } : row,
          ),
        },
      }
    case 'approve':
      return {
        ...state,
        step: 4,
        maxReached: 4,
        approvedSnapshot: { ...state.draft },
        sentBack: false,
      }
    case 'send-back':
      return { ...state, sentBack: true }
    default:
      return state
  }
}

function CheckBadge({ status }: { status: 'matched' | 'review' }) {
  const label = status === 'matched' ? 'Matched' : 'Check this'
  return (
    <span
      className={
        status === 'matched'
          ? 'inline-block border border-line-strong bg-surface px-2 py-0.5 font-mono text-[11px] uppercase tracking-widest text-muted'
          : 'inline-block border border-gold bg-gold-muted px-2 py-0.5 font-mono text-[11px] uppercase tracking-widest text-ink'
      }
    >
      {label}
    </span>
  )
}

function formatAuditTime() {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date())
}

export function OrderEntryWorkflow() {
  const headingId = useId()
  const [state, dispatch] = useReducer(reducer, {
    step: 1,
    maxReached: 1,
    draft: initialMockOrder,
    approvedSnapshot: null,
    sentBack: false,
  })
  const [auditApprover] = useState('Jordan M. (sample reviewer)')
  const reducedMotion = usePrefersReducedMotion()

  const advanceStep = useCallback(() => {
    dispatch({ type: 'next' })
  }, [])

  const { progress, showProgress, resetAutoplay } = useStepAutoplay(
    state.step,
    reducedMotion,
    advanceStep,
  )

  const goToStep = useCallback(
    (step: StepId) => {
      resetAutoplay()
      dispatch({ type: 'go', step })
    },
    [resetAutoplay],
  )

  const manualNext = useCallback(() => {
    resetAutoplay()
    dispatch({ type: 'next' })
  }, [resetAutoplay])

  const manualBack = useCallback(() => {
    if (state.step <= 1) return
    resetAutoplay()
    dispatch({ type: 'go', step: (state.step - 1) as StepId })
  }, [resetAutoplay, state.step])

  const stepPanelId = (n: StepId) => `order-workflow-panel-${n}`

  return (
    <section className="mt-10" aria-labelledby={headingId}>
      <h2 id={headingId} className="sr-only">
        Sample order entry workflow
      </h2>

      <div className="surface-card overflow-hidden shadow-[0_12px_40px_rgba(10,10,10,0.06)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-strong bg-surface-sunken px-4 py-2.5 sm:px-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">BOTNIST order queue · Sample</p>
          <span className="font-mono text-[10px] uppercase tracking-widest text-ink">Inbox · 1 mock PO</span>
        </div>

        <WorkflowChrome
          step={state.step}
          maxReached={state.maxReached}
          progress={progress}
          showProgress={showProgress}
          onGo={goToStep}
          onBack={manualBack}
          onNext={manualNext}
          stepPanelId={stepPanelId}
        />

        <div className="border-t border-line-strong bg-surface p-5 sm:p-8">
        {state.step === 1 && (
          <div id={stepPanelId(1)} role="region" aria-label="Step 1: Order arrives">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">Inbound</p>
            <p className="mt-2 text-lg font-medium">A purchase order lands in your queue</p>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              Email attachment, portal upload, or scan. BOTNIST reads the document; your team stays in control of what
              gets written to your ERP.
            </p>
            <div className="mt-6 grid gap-6 lg:grid-cols-2 lg:items-start">
              <MockPoPreview />
              <div className="space-y-3 text-sm">
                <p>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-muted">Customer </span>
                  <br />
                  Sample Customer A
                </p>
                <p>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-muted">Source </span>
                  <br />
                  Sample inbox · PDF attachment
                </p>
                <p className="text-muted">Status: waiting to be read (mock)</p>
              </div>
            </div>
          </div>
        )}

        {state.step === 2 && (
          <div id={stepPanelId(2)} role="region" aria-label="Step 2: Details read">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">Extracted fields</p>
            <p className="mt-2 text-lg font-medium">Structured data with match hints</p>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              {(
                [
                  ['poNumber', 'PO #', state.draft.poNumber, 'matched'],
                  ['poDate', 'PO date', state.draft.poDate, 'matched'],
                  ['customer', 'Customer', state.draft.customer, 'matched'],
                  ['billTo', 'Bill to', state.draft.billTo, 'matched'],
                  ['shipTo', 'Ship to', state.draft.shipTo, 'review'],
                ] as const
              ).map(([key, label, value, status]) => (
                <div
                  key={key}
                  className={`p-4 ${key === flaggedFieldId ? 'gold-highlight' : 'border border-line-strong bg-surface'}`}
                >
                  <dt className="font-mono text-[10px] uppercase tracking-widest text-muted">{label}</dt>
                  <dd className="mt-2 whitespace-pre-line text-sm">{value}</dd>
                  {key === flaggedFieldId ? (
                    <p className="mt-2 text-xs text-muted">Ship-to differs from customer record. Confirm before post.</p>
                  ) : null}
                  <dd className="mt-3">
                    <CheckBadge status={key === flaggedFieldId ? 'review' : status} />
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 overflow-x-auto border border-line">
              <table className="w-full min-w-[320px] text-left text-sm">
                <caption className="sr-only">Extracted line items</caption>
                <thead>
                  <tr className="border-b border-line font-mono text-[10px] uppercase tracking-widest text-muted">
                    <th className="px-4 py-3" scope="col">
                      Part
                    </th>
                    <th className="px-4 py-3" scope="col">
                      Qty
                    </th>
                    <th className="px-4 py-3" scope="col">
                      Price
                    </th>
                    <th className="px-4 py-3" scope="col">
                      Check
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {state.draft.lineItems.map((row) => (
                    <tr key={row.id} className="border-b border-line last:border-b-0">
                      <td className="px-4 py-3 font-mono text-xs">{row.part}</td>
                      <td className="px-4 py-3 font-mono text-xs">{row.qty}</td>
                      <td className="px-4 py-3 font-mono text-xs">{row.price}</td>
                      <td className="px-4 py-3">
                        <CheckBadge status="matched" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {state.step === 3 && (
          <div id={stepPanelId(3)} role="region" aria-label="Step 3: Team reviews">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">Human review</p>
            <p className="mt-2 text-lg font-medium">Edit anything before it posts</p>
            <p className="mt-2 max-w-2xl text-sm text-muted">
              Nothing writes to your system until someone approves. Fix the flagged ship-to or any other field.
            </p>
            {state.sentBack && (
              <p className="mt-4 border border-line bg-paper px-4 py-3 text-sm" role="status">
                Sent back for another look (sample). In production this would return to the queue with notes.
              </p>
            )}
            <div className="mt-6 space-y-4">
              <div>
                <label className="font-mono text-[10px] uppercase tracking-widest text-muted" htmlFor="review-po">
                  PO #
                </label>
                <input
                  id="review-po"
                  className="mt-2 w-full border border-line bg-paper px-4 py-3 font-body text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  value={state.draft.poNumber}
                  onChange={(e) => dispatch({ type: 'patch', field: 'poNumber', value: e.target.value })}
                />
              </div>
              <div>
                <label className="font-mono text-[10px] uppercase tracking-widest text-muted" htmlFor="review-date">
                  PO date
                </label>
                <input
                  id="review-date"
                  className="mt-2 w-full border border-line bg-paper px-4 py-3 font-body text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  value={state.draft.poDate}
                  onChange={(e) => dispatch({ type: 'patch', field: 'poDate', value: e.target.value })}
                />
              </div>
              <div>
                <label className="font-mono text-[10px] uppercase tracking-widest text-muted" htmlFor="review-customer">
                  Customer
                </label>
                <input
                  id="review-customer"
                  className="mt-2 w-full border border-line bg-paper px-4 py-3 font-body text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  value={state.draft.customer}
                  onChange={(e) => dispatch({ type: 'patch', field: 'customer', value: e.target.value })}
                />
              </div>
              <div>
                <label className="font-mono text-[10px] uppercase tracking-widest text-muted" htmlFor="review-bill">
                  Bill to
                </label>
                <textarea
                  id="review-bill"
                  rows={3}
                  className="mt-2 w-full border border-line bg-paper px-4 py-3 font-body text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  value={state.draft.billTo}
                  onChange={(e) => dispatch({ type: 'patch', field: 'billTo', value: e.target.value })}
                />
              </div>
              <div>
                <label className="font-mono text-[10px] uppercase tracking-widest text-muted" htmlFor="review-ship">
                  Ship to
                </label>
                <textarea
                  id="review-ship"
                  rows={3}
                  className="input-field mt-2 gold-highlight px-4 py-3 text-sm"
                  value={state.draft.shipTo}
                  onChange={(e) => dispatch({ type: 'patch', field: 'shipTo', value: e.target.value })}
                />
              </div>
              <fieldset className="border border-line p-4">
                <legend className="px-1 font-mono text-[10px] uppercase tracking-widest text-muted">Line items</legend>
                <ul className="mt-3 space-y-4">
                  {state.draft.lineItems.map((row, index) => (
                    <li key={row.id} className="grid gap-3 sm:grid-cols-3">
                      <MotionLabel id={`part-${row.id}`} text="Part" />
                      <input
                        id={`part-${row.id}`}
                        aria-label={`Line ${index + 1} part number`}
                        className="border border-line bg-paper px-3 py-2 font-mono text-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                        value={row.part}
                        onChange={(e) =>
                          dispatch({ type: 'patch-line', id: row.id, field: 'part', value: e.target.value })
                        }
                      />
                      <MotionLabel id={`qty-${row.id}`} text="Qty" />
                      <input
                        id={`qty-${row.id}`}
                        inputMode="numeric"
                        aria-label={`Line ${index + 1} quantity`}
                        className="border border-line bg-paper px-3 py-2 font-mono text-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                        value={String(row.qty)}
                        onChange={(e) =>
                          dispatch({ type: 'patch-line', id: row.id, field: 'qty', value: e.target.value })
                        }
                      />
                      <MotionLabel id={`price-${row.id}`} text="Price" />
                      <input
                        id={`price-${row.id}`}
                        aria-label={`Line ${index + 1} price`}
                        className="border border-line bg-paper px-3 py-2 font-mono text-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                        value={row.price}
                        onChange={(e) =>
                          dispatch({ type: 'patch-line', id: row.id, field: 'price', value: e.target.value })
                        }
                      />
                    </li>
                  ))}
                </ul>
              </fieldset>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                className="pixel-border inline-flex min-h-11 items-center bg-ink px-6 py-3 font-mono text-xs uppercase tracking-widest text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                onClick={() => {
                  resetAutoplay()
                  dispatch({ type: 'approve' })
                }}
              >
                Approve
              </button>
              <button
                type="button"
                className="pixel-border inline-flex min-h-11 items-center bg-paper px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                onClick={() => dispatch({ type: 'send-back' })}
              >
                Send back
              </button>
            </div>
          </div>
        )}

        {state.step === 4 && state.approvedSnapshot && (
          <div id={stepPanelId(4)} role="region" aria-label="Step 4: Approved">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">Receipt</p>
            <p className="mt-2 font-display text-2xl">Human approved</p>
            <p className="mt-2 text-sm text-muted">
              Mock post only: no data left this page. In production, approved fields would write to your order system.
            </p>
            <div className="mt-6 border border-line p-4">
              <h3 className="font-mono text-[10px] uppercase tracking-widest text-muted">Audit log (sample)</h3>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <span className="text-muted">{formatAuditTime()}</span> · {auditApprover} approved PO{' '}
                  {state.approvedSnapshot.poNumber}
                </li>
                {state.approvedSnapshot.shipTo !== initialMockOrder.shipTo && (
                  <li>
                    <span className="text-muted">{formatAuditTime()}</span> · Ship to updated before approval (sample)
                  </li>
                )}
                <li>
                  <span className="text-muted">{formatAuditTime()}</span> · Three line items matched on read (sample)
                </li>
              </ul>
            </div>
            <SampleTimingCards />
          </div>
        )}
        </div>
      </div>
    </section>
  )
}

type WorkflowChromeProps = {
  step: StepId
  maxReached: StepId
  progress: number
  showProgress: boolean
  onGo: (step: StepId) => void
  onBack: () => void
  onNext: () => void
  stepPanelId: (n: StepId) => string
}

function WorkflowChrome({
  step,
  maxReached,
  progress,
  showProgress,
  onGo,
  onBack,
  onNext,
  stepPanelId,
}: WorkflowChromeProps) {
  const progressId = useId()

  return (
    <header className="sticky top-[4.25rem] z-10 border-b border-line-strong bg-surface p-3 sm:top-16 sm:p-4">
      <nav aria-label="Workflow steps">
        <ol className="grid grid-cols-4 gap-1 sm:gap-2">
          {STEPS.map((s) => {
            const reachable = s.id <= maxReached
            const current = s.id === step
            const completed = s.id < step

            return (
              <li key={s.id} className="flex min-w-0 flex-col items-stretch">
                <button
                  type="button"
                  disabled={!reachable}
                  aria-current={current ? 'step' : undefined}
                  aria-controls={stepPanelId(s.id)}
                  onClick={() => reachable && onGo(s.id)}
                  className={`flex min-h-11 w-full flex-col items-center justify-center gap-1 rounded-md px-1 py-1.5 text-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:min-h-0 sm:flex-row sm:justify-start sm:gap-2 sm:px-2 sm:py-2 ${
                    current
                      ? 'bg-gold-muted ring-1 ring-gold'
                      : reachable
                        ? 'hover:bg-surface-sunken'
                        : 'cursor-not-allowed text-muted'
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 font-mono text-[11px] tabular-nums ${
                      current
                        ? 'border-gold bg-surface text-ink underline decoration-gold decoration-2 underline-offset-4'
                        : completed
                          ? 'border-ink bg-ink text-paper'
                          : reachable
                            ? 'border-[color-mix(in_srgb,var(--color-ink)_35%,transparent)] bg-paper text-muted'
                            : 'border-line bg-paper/60 text-muted'
                    }`}
                    aria-hidden
                  >
                    {completed ? '✓' : s.id}
                  </span>
                  <span
                    className={`max-w-full font-mono text-[8px] leading-tight uppercase tracking-wide sm:text-[10px] sm:tracking-widest ${
                      current ? 'text-ink' : 'text-muted'
                    }`}
                  >
                    <span className="sm:hidden">{s.label.split(' ')[0]}</span>
                    <span className="hidden sm:inline">{s.label}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </nav>

      {showProgress && (
        <div className="mt-3">
          <p className="sr-only" id={progressId}>
            Demo advances to the next step when the bar completes. Use Next to skip.
          </p>
          <div
            className="h-1 w-full overflow-hidden rounded-full bg-line"
            role="progressbar"
            aria-labelledby={progressId}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
          >
            <div className="h-full origin-left bg-ink" style={{ width: `${progress * 100}%` }} />
          </div>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
        <button
          type="button"
          disabled={step <= 1}
          onClick={onBack}
          className="pixel-border btn-secondary disabled:opacity-40"
        >
          Back
        </button>

        {step < 3 ? (
          <button
            type="button"
            className="pixel-border inline-flex min-h-11 items-center bg-ink px-5 py-2.5 font-mono text-xs uppercase tracking-widest text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:px-6 sm:py-3"
            onClick={onNext}
          >
            Next
          </button>
        ) : step === 3 ? (
          <p className="max-w-[14rem] text-right text-[11px] leading-snug text-muted sm:max-w-none">
            Approve or send back below to finish the sample.
          </p>
        ) : (
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted">Complete</span>
        )}
      </div>
    </header>
  )
}

function MotionLabel({ id, text }: { id: string; text: string }) {
  return (
    <label htmlFor={id} className="sr-only sm:not-sr-only sm:font-mono sm:text-[10px] sm:uppercase sm:tracking-widest sm:text-muted">
      {text}
    </label>
  )
}

function SampleTimingCards() {
  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2">
      <div className="border border-line p-4">
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted">{sampleTiming.beforeLabel}</p>
        <p className="mt-2 font-display text-xl">{sampleTiming.beforeValue}</p>
      </div>
      <div className="border border-gold bg-gold-muted p-4">
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted">{sampleTiming.afterLabel}</p>
        <p className="mt-2 font-display text-xl text-ink">{sampleTiming.afterValue}</p>
      </div>
      <p className="sm:col-span-2 text-xs text-muted">
        Sample timings only, not results from a client engagement.
      </p>
    </div>
  )
}