import { staffAssessmentPage } from '../../config/site'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentProblemMethod() {
  const { problem } = staffAssessmentPage

  return (
    <AssessmentSection ariaLabelledby="assessment-problem-heading">
      <div className="mx-auto max-w-3xl text-center">
        <h2 id="assessment-problem-heading" className="font-display text-3xl text-balance md:text-4xl">
          {problem.headline}
        </h2>
        <p className="mt-4 text-lg text-muted">{problem.body}</p>
        <ul className="mt-8 space-y-3 text-left text-muted md:mx-auto md:max-w-xl">
          {problem.points.map((point) => (
            <li key={point} className="flex gap-3 leading-relaxed">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink" aria-hidden />
              {point}
            </li>
          ))}
        </ul>
      </div>
    </AssessmentSection>
  )
}