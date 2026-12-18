import { staffAssessmentPage } from '../../config/site'
import { AssessmentSection } from './AssessmentSection'

const BOT_DISC_COLORS = ['#e85d2a', '#3d8b5a', '#2f6fad'] as const

const TODAY_BLOCKS = [
  'rote',
  'rote',
  'strategic',
  'strategic',
  'rote',
  'strategic',
  'rote',
  'strategic',
] as const

const AFTER_BLOCKS = [
  'freed',
  'freed',
  'freed',
  'freed',
  'productivity',
  'productivity',
  'productivity',
  'productivity',
] as const

const HOUR_LABELS = ['9h', '10h', '11h', '12h', '1h', '2h', '3h', '4h']

type BlockKind = (typeof TODAY_BLOCKS)[number] | (typeof AFTER_BLOCKS)[number]

function hourBlockClass(kind: BlockKind): string {
  const base =
    'flex min-h-6 items-center justify-center border border-line px-0.5 font-mono text-[8px] uppercase tracking-wide sm:min-h-7 sm:px-1 sm:text-[10px] sm:tracking-widest md:min-h-8 md:text-[11px]'

  switch (kind) {
    case 'rote':
      return `${base} border-[rgba(150,55,52,0.45)] bg-[rgba(180,72,68,0.22)]`
    case 'strategic':
      return `${base} bg-[rgba(72,120,86,0.18)]`
    case 'freed':
      return `${base} border-dashed text-muted`
    case 'productivity':
      return `${base} flex-[1.2] border-ink bg-[rgba(56,100,72,0.55)] font-semibold text-paper`
    default:
      return base
  }
}

function BotDiscs() {
  return (
    <span className="inline-flex gap-1" aria-hidden>
      {BOT_DISC_COLORS.map((color) => (
        <span
          key={color}
          className="h-3.5 w-3.5 rounded-full border-2 border-ink"
          style={{ backgroundColor: color }}
        />
      ))}
    </span>
  )
}

function HourColumn({
  title,
  blocks,
  productivityLabel,
}: {
  title: string
  blocks: readonly BlockKind[]
  productivityLabel: string
}) {
  const hasProductivity = blocks.some((k) => k === 'productivity')

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1 sm:gap-2">
      <p className="font-mono text-[9px] font-medium uppercase tracking-widest text-ink sm:text-[11px]">{title}</p>
      <ul className="flex flex-col gap-0.5 sm:gap-1" aria-hidden>
        {blocks.map((kind, index) => {
          const showHour = index % 2 === 0
          const isProductivityLead = kind === 'productivity' && index === 4
          return (
            <li
              key={`${kind}-${index}`}
              className={hourBlockClass(kind)}
              style={kind === 'freed' ? { flex: 0.85 } : kind === 'productivity' ? { flex: 1.2 } : { flex: 1 }}
            >
              {showHour ? HOUR_LABELS[index] : null}
              {isProductivityLead ? (
                <span className="ml-1 hidden text-center font-body normal-case tracking-normal sm:inline">
                  {productivityLabel}
                </span>
              ) : null}
            </li>
          )
        })}
      </ul>
      {hasProductivity ? (
        <p className="font-body text-[11px] leading-snug text-muted sm:hidden">{productivityLabel}</p>
      ) : null}
    </div>
  )
}

export function AssessmentTimeReclaimDiagram() {
  const copy = staffAssessmentPage.timeReclaimDiagram

  return (
    <AssessmentSection ariaLabelledby="assessment-time-reclaim-heading">
      <figure className="mx-auto max-w-5xl">
        <figcaption className="max-w-3xl">
          <h2 id="assessment-time-reclaim-heading" className="font-display text-3xl text-balance md:text-4xl">
            {copy.headline}
          </h2>
          <p className="mt-4 font-body text-lg leading-relaxed text-muted">{copy.subcopy}</p>
        </figcaption>

        <div
          className="pixel-border mt-10 overflow-x-hidden border border-line bg-paper p-3 sm:p-5 md:p-8"
          role="img"
          aria-labelledby="assessment-time-reclaim-heading"
          aria-describedby="assessment-time-reclaim-desc"
        >
          <div className="flex flex-wrap gap-4 gap-y-2 font-mono text-[11px] text-ink">
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[rgba(150,55,52,0.85)]" aria-hidden />
              {copy.legendRote}
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[rgba(56,100,72,0.85)]" aria-hidden />
              {copy.legendStrategic}
            </span>
          </div>

          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">{copy.hourRangeLabel}</p>

          <div className="mt-6 flex flex-col gap-6 sm:gap-8 lg:flex-row lg:items-stretch lg:gap-6">
            <div className="flex min-w-0 flex-1 flex-row flex-nowrap gap-2 sm:gap-4">
              <HourColumn
                title={copy.columnToday}
                blocks={TODAY_BLOCKS}
                productivityLabel={copy.productivityBlockLabel}
              />
              <HourColumn
                title={copy.columnAfter}
                blocks={AFTER_BLOCKS}
                productivityLabel={copy.productivityBlockLabel}
              />
            </div>

            <aside className="flex shrink-0 flex-col justify-center gap-3 border-t border-line pt-4 sm:gap-4 sm:pt-6 lg:w-56 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6 xl:w-64">
              <div className="flex items-center gap-2 sm:gap-3" aria-label={copy.railClockLabel}>
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-paper font-mono text-[9px] font-semibold uppercase tracking-tight sm:h-14 sm:w-14 sm:text-[10px]"
                  aria-hidden
                >
                  24/7
                </span>
                <p className="font-mono text-[9px] font-medium uppercase tracking-widest sm:text-[11px]">{copy.railClockLabel}</p>
              </div>

              <div className="border border-line bg-paper/80 p-3 sm:p-4">
                <p className="font-mono text-[11px] font-medium uppercase tracking-widest">{copy.railHeading}</p>
                <p className="mt-3 font-mono text-[11px] leading-relaxed text-ink">{copy.railTasks}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <BotDiscs />
                  <span className="font-mono text-[11px] font-medium">{copy.railAgentsLabel}</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted">{copy.railNote}</p>
              </div>
            </aside>
          </div>
        </div>

        <p id="assessment-time-reclaim-desc" className="sr-only">
          {copy.longDescription}
        </p>
      </figure>
    </AssessmentSection>
  )
}