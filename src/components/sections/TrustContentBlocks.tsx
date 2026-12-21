import { Link } from 'react-router-dom'
import { businessAssessmentOfferName, dataHandlingBlock, erpFitBlock, whoYouWorkWith } from '../../config/site'

type BlockTone = 'default' | 'bordered'

function sectionClass(tone: BlockTone) {
  return tone === 'bordered' ? 'border-t border-line py-12 md:py-16' : 'py-12 md:py-16'
}

export function ErpFitSection({ tone = 'default', id = 'erp-fit' }: { tone?: BlockTone; id?: string }) {
  const { eyebrow, headline, steps, itNote } = erpFitBlock
  return (
    <section className={sectionClass(tone)} aria-labelledby={`${id}-heading`} id={id}>
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">{eyebrow}</p>
      <h2 id={`${id}-heading`} className="font-display mt-2 max-w-2xl text-3xl text-balance md:text-4xl">
        {headline}
      </h2>
      <ol className="mt-8 max-w-2xl list-decimal space-y-4 pl-5 text-muted">
        {steps.map((step) => (
          <li key={step} className="leading-relaxed">
            {step}
          </li>
        ))}
      </ol>
      <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted">{itNote}</p>
    </section>
  )
}

export function DataHandlingSection({ tone = 'bordered', id = 'data-handling' }: { tone?: BlockTone; id?: string }) {
  const { eyebrow, headline, bullets } = dataHandlingBlock
  return (
    <section className={sectionClass(tone)} aria-labelledby={`${id}-heading`} id={id}>
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">{eyebrow}</p>
      <h2 id={`${id}-heading`} className="font-display mt-2 max-w-2xl text-3xl text-balance">
        {headline}
      </h2>
      <ul className="mt-8 max-w-2xl space-y-4">
        {bullets.map((item) => (
          <li key={item} className="flex gap-3 leading-relaxed text-muted">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink" aria-hidden />
            {item}
          </li>
        ))}
      </ul>
    </section>
  )
}

export function WhoYouWorkWithSection({
  tone = 'bordered',
  id = 'who-you-work-with',
  variant = 'full',
}: {
  tone?: BlockTone
  id?: string
  variant?: 'full' | 'brief'
}) {
  const { headline, intro, directDelivery, honestScope } = whoYouWorkWith

  return (
    <section className={sectionClass(tone)} aria-labelledby={`${id}-heading`} id={id}>
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Team</p>
      <h2 id={`${id}-heading`} className="font-display mt-2 max-w-2xl text-3xl text-balance md:text-4xl">
        {headline}
      </h2>
      <div className="mt-6 max-w-2xl space-y-4 leading-relaxed text-muted">
        <p>{variant === 'brief' ? whoYouWorkWith.briefOnHome : intro}</p>
        {variant === 'full' ? <p>{directDelivery}</p> : null}
        <p>
          {honestScope.beforeSampleWorkflow}{' '}
          <Link to="/sample-order-entry" className="text-ink underline decoration-1 underline-offset-4">
            sample order entry
          </Link>
          {honestScope.betweenLinks}{' '}
          <Link to="/report/sample" className="text-ink underline decoration-1 underline-offset-4">
            sample report
          </Link>
          {honestScope.beforeAssessment} {businessAssessmentOfferName}
          {honestScope.afterAssessment}
        </p>
      </div>
    </section>
  )
}