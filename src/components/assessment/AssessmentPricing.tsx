import { staffAssessmentPage } from '../../config/site'
import { AssessmentBookCta } from './AssessmentBookCta'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentPricing() {
  const { pricing } = staffAssessmentPage

  return (
    <AssessmentSection ariaLabelledby="assessment-pricing-heading" className="bg-paper/50">
      <div className="mx-auto max-w-2xl">
        <h2
          id="assessment-pricing-heading"
          className="text-center font-display text-3xl text-balance md:text-4xl"
        >
          {pricing.headline}
        </h2>
        <p className="mt-6 text-center font-display text-4xl md:text-5xl">{pricing.range}</p>
        <p className="mt-4 text-center text-muted">{pricing.body}</p>
        <h3 className="mt-12 text-center font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
          Typical journey
        </h3>
        <ol className="mt-6 space-y-4 text-muted">
          {pricing.buyerJourney.map((step, index) => (
            <li key={step} className="flex gap-4 leading-relaxed">
              <span className="font-mono text-[11px] uppercase tracking-widest text-ink/70">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <h3 className="mt-12 text-center font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
          What the assessment includes
        </h3>
        <ol className="mt-6 space-y-4 text-muted">
          {pricing.steps.map((step, index) => (
            <li key={step} className="flex gap-4 leading-relaxed">
              <span className="font-mono text-[11px] uppercase tracking-widest text-ink/70">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-center text-sm leading-relaxed text-muted">{pricing.timeline}</p>
        <p className="mt-6 text-center font-body text-base font-medium leading-relaxed">
          {pricing.guarantee}
        </p>
        <p className="mt-4 text-center text-sm leading-relaxed text-muted">{pricing.reportNote}</p>
        <p className="mt-4 text-center text-sm leading-relaxed text-muted">{pricing.creditNote}</p>
        <div className="mt-10 flex justify-center">
          <AssessmentBookCta />
        </div>
      </div>
    </AssessmentSection>
  )
}