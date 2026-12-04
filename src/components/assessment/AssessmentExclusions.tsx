import { staffAssessmentPage } from '../../config/site'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentExclusions() {
  const { exclusions, measured } = staffAssessmentPage

  return (
    <AssessmentSection ariaLabelledby="assessment-exclusions-heading">
      <div className="grid gap-12 lg:grid-cols-2">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Scope</p>
          <h2 id="assessment-exclusions-heading" className="font-display mt-2 text-2xl">
            {exclusions.headline}
          </h2>
          <ul className="mt-6 space-y-2 text-sm leading-relaxed text-muted">
            {exclusions.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">{exclusions.disclaimer}</p>
        </div>
        <div className="border border-line bg-paper p-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">After the assessment</p>
          <h2 className="font-display mt-2 text-2xl">{measured.headline}</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted">{measured.body}</p>
        </div>
      </div>
    </AssessmentSection>
  )
}