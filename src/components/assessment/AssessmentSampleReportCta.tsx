import { Link } from 'react-router-dom'
import { staffAssessmentPage } from '../../config/site'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentSampleReportCta() {
  const cta = staffAssessmentPage.sampleReportCta

  return (
    <AssessmentSection ariaLabelledby="assessment-sample-report-heading">
      <div className="mx-auto max-w-2xl text-center">
        <h2 id="assessment-sample-report-heading" className="font-display text-3xl md:text-4xl">
          {cta.headline}
        </h2>
        <p className="mt-4 text-muted">{cta.body}</p>
        <Link
          to={cta.href}
          className="pixel-border mt-8 inline-flex min-h-11 items-center bg-paper px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink"
        >
          {cta.label}
        </Link>
      </div>
    </AssessmentSection>
  )
}