import { staffAssessmentPage } from '../../config/site'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentDollarMethod() {
  const { dollarMethod } = staffAssessmentPage

  return (
    <AssessmentSection ariaLabelledby="assessment-dollar-heading" className="border-y border-line">
      <div className="grid gap-12 lg:grid-cols-2 lg:items-start">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">The math</p>
          <h2 id="assessment-dollar-heading" className="font-display mt-2 text-3xl text-balance">
            {dollarMethod.headline}
          </h2>
          <p className="mt-6 font-mono text-sm leading-relaxed md:text-base">{dollarMethod.formula}</p>
          <ul className="mt-8 space-y-4">
            {dollarMethod.bullets.map((item) => (
              <li key={item} className="flex gap-3 leading-relaxed text-muted">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-6 border border-line bg-paper p-6">
          <p className="text-sm leading-relaxed text-muted">{dollarMethod.example}</p>
          <p className="border-t border-line pt-6 text-sm leading-relaxed font-medium">{dollarMethod.honesty}</p>
        </div>
      </div>
    </AssessmentSection>
  )
}