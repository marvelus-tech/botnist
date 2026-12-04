import { staffAssessmentPage } from '../../config/site'
import { AssessmentBookCta } from './AssessmentBookCta'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentFinalCta() {
  const { finalCta } = staffAssessmentPage
  return (
    <AssessmentSection fullBleed>
      <div className="border border-line bg-paper px-[var(--space-page)] py-16 text-center md:py-24">
        <div className="mx-auto max-w-2xl">
          <h2 className="font-display text-3xl text-balance md:text-4xl">{finalCta.headline}</h2>
          <p className="mt-4 text-muted">{finalCta.body}</p>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-widest">{finalCta.priceHint}</p>
          <div className="mt-10 flex justify-center">
            <AssessmentBookCta />
          </div>
        </div>
      </div>
    </AssessmentSection>
  )
}