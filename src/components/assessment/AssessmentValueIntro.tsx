import { staffAssessmentPage } from '../../config/site'
import { AssessmentBookCta } from './AssessmentBookCta'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentValueIntro() {
  const { valueIntro } = staffAssessmentPage
  return (
    <AssessmentSection ariaLabelledby="assessment-value-heading">
      <div className="mx-auto max-w-[42rem] text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">{valueIntro.eyebrow}</p>
        <h1 id="assessment-value-heading" className="font-display mt-4 text-4xl text-balance md:text-5xl">
          {valueIntro.headline}
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-muted">{valueIntro.body}</p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <AssessmentBookCta />
          <a
            href={valueIntro.secondaryCtaHref}
            className="inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-widest underline decoration-1 underline-offset-4"
          >
            {valueIntro.secondaryCtaLabel}
          </a>
        </div>
      </div>
    </AssessmentSection>
  )
}