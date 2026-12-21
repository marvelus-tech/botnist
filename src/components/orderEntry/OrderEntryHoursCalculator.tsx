import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { businessAssessmentOfferName, dollarMaths, primaryCta, staffAssessmentBookHref } from '../../config/site'
import {
  computeOrderEntryHours,
  formatDollars,
  formatHours,
  type OrderVolumePeriod,
} from '../../lib/orderEntryHoursMath'

function parsePositive(value: string): number | null {
  const n = Number(value)
  if (!Number.isFinite(n) || n <= 0) return null
  return n
}

export function OrderEntryHoursCalculator() {
  const [volumePeriod, setVolumePeriod] = useState<OrderVolumePeriod>('day')
  const [volume, setVolume] = useState('40')
  const [minutesPerOrder, setMinutesPerOrder] = useState('8')
  const [headcount, setHeadcount] = useState('')
  const [hourlyRate, setHourlyRate] = useState('')

  const result = useMemo(() => {
    const vol = parsePositive(volume) ?? 0
    const minutes = parsePositive(minutesPerOrder) ?? 0
    return computeOrderEntryHours({
      volume: vol,
      volumePeriod,
      minutesPerOrder: minutes,
      headcount: headcount.trim() === '' ? null : parsePositive(headcount),
      hourlyRate: hourlyRate.trim() === '' ? null : parsePositive(hourlyRate),
    })
  }, [volume, volumePeriod, minutesPerOrder, headcount, hourlyRate])

  return (
    <div className="mt-10 max-w-3xl border border-line bg-paper p-6 md:p-8">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Interactive estimate</p>
      <h2 className="font-display mt-2 text-2xl md:text-3xl">Order entry hours calculator</h2>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Plug in how many customer orders you touch and how long each one takes on average. We use a five-day operations
        week unless you enter orders per week directly. Figures are illustrative, not a quote.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <fieldset>
          <legend className="font-mono text-[10px] uppercase tracking-widest text-muted">Order volume</legend>
          <div className="mt-2 flex gap-2">
            {(['day', 'week'] as const).map((period) => (
              <button
                key={period}
                type="button"
                onClick={() => setVolumePeriod(period)}
                className={`min-h-11 flex-1 border px-3 py-2 font-mono text-[10px] uppercase tracking-widest ${
                  volumePeriod === period ? 'border-ink bg-ink text-paper' : 'border-line bg-paper text-ink'
                }`}
              >
                Per {period}
              </button>
            ))}
          </div>
          <label className="mt-4 block">
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted">Orders</span>
            <input
              type="number"
              min={1}
              step={1}
              value={volume}
              onChange={(e) => setVolume(e.target.value)}
              className="mt-2 w-full border border-line bg-paper px-3 py-2 font-body text-base"
            />
          </label>
        </fieldset>

        <label className="block">
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted">Minutes per order</span>
          <input
            type="number"
            min={1}
            step={0.5}
            value={minutesPerOrder}
            onChange={(e) => setMinutesPerOrder(e.target.value)}
            className="mt-2 w-full border border-line bg-paper px-3 py-2 font-body text-base"
          />
          <span className="mt-2 block text-xs text-muted">
            Include inbox triage, lookups, corrections, and ERP post time.
          </span>
        </label>

        <label className="block">
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted">Order desk headcount (optional)</span>
          <input
            type="number"
            min={1}
            step={1}
            value={headcount}
            onChange={(e) => setHeadcount(e.target.value)}
            placeholder="e.g. 3"
            className="mt-2 w-full border border-line bg-paper px-3 py-2 font-body text-base"
          />
        </label>

        <label className="block">
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
            Loaded hourly rate USD (optional)
          </span>
          <input
            type="number"
            min={1}
            step={1}
            value={hourlyRate}
            onChange={(e) => setHourlyRate(e.target.value)}
            placeholder="e.g. 32"
            className="mt-2 w-full border border-line bg-paper px-3 py-2 font-body text-base"
          />
          <span className="mt-2 block text-xs text-muted">Uses the same formula as our assessment dollar math.</span>
        </label>
      </div>

      <div className="mt-10 border-t border-line pt-8">
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted">Your estimate</p>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-muted">Orders per week (5-day ops)</dt>
            <dd className="font-display text-2xl">{formatHours(result.ordersPerWeek)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Minutes on order entry per week</dt>
            <dd className="font-display text-2xl">{formatHours(result.minutesPerWeek)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Hours per week</dt>
            <dd className="font-display text-2xl">{formatHours(result.hoursPerWeek)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Hours per month (~4.33 weeks)</dt>
            <dd className="font-display text-2xl">{formatHours(result.hoursPerMonth)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Annual hours (52 weeks)</dt>
            <dd className="font-display text-2xl">{formatHours(result.annualHours)}</dd>
          </div>
          {result.hoursPerFteWeek != null ? (
            <div>
              <dt className="text-sm text-muted">Hours per FTE per week</dt>
              <dd className="font-display text-2xl">{formatHours(result.hoursPerFteWeek)}</dd>
            </div>
          ) : null}
          {result.illustrativeAnnualDollars != null ? (
            <div className="sm:col-span-2">
              <dt className="text-sm text-muted">Illustrative loaded labor per year</dt>
              <dd className="font-display text-2xl">{formatDollars(result.illustrativeAnnualDollars)}</dd>
              <dd className="mt-2 text-xs text-muted">{dollarMaths.formula}</dd>
            </div>
          ) : null}
        </dl>
        <p className="mt-6 text-sm leading-relaxed text-muted">{dollarMaths.honesty}</p>
        <p className="mt-2 text-sm text-muted">
          {dollarMaths.example.note} For a ranked view across roles, start with the{' '}
          <Link to="/assessment" className="underline underline-offset-2">
            {businessAssessmentOfferName}
          </Link>
          .
        </p>
      </div>

      <div className="mt-8 flex flex-wrap gap-4">
        <Link
          to="/sample-order-entry"
          className="pixel-border inline-flex min-h-11 items-center bg-ink px-6 py-3 font-mono text-xs uppercase tracking-widest text-paper"
        >
          Try sample workflow
        </Link>
        <Link
          to={staffAssessmentBookHref}
          className="pixel-border inline-flex min-h-11 items-center bg-paper px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink"
        >
          {primaryCta.label}
        </Link>
      </div>
    </div>
  )
}