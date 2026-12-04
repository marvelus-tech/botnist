import { staffAssessmentPage } from '../../config/site'
import { AssessmentBookCta } from './AssessmentBookCta'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentPricing() {
  const { pricing } = staffAssessmentPage

  return (
    <AssessmentSection ariaLabelledby="assessment-pricing-heading" className="bg-paper/50">
      <div className="mx-auto max-w-2xl text-center">
        <h2 id="assessment-pricing-heading" className="font-display text-3xl text-balance md:text-4xl">
          {pricing.headline}
        </h2>
        <p className="font-display mt-6 text-4xl md:text-5xl">{pricing.range}</p>
        <p className="mt-4 text-muted">{pricing.body}</p>
        <p className="mt-6 text-sm leading-relaxed text-muted">{pricing.creditNote}</p>
        <div className="mt-10 flex justify-center">
          <AssessmentBookCta />
        </div>
      </div>
    </AssessmentSection>
  )
}