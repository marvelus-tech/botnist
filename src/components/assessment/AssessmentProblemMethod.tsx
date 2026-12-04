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
        <ol className="mt-8 space-y-4 text-left text-muted md:mx-auto md:max-w-xl">
          {problem.points.map((point, index) => (
            <li key={point} className="flex gap-4 leading-relaxed">
              <span className="font-mono text-[11px] uppercase tracking-widest text-ink/70">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span>{point}</span>
            </li>
          ))}
        </ol>
      </div>
    </AssessmentSection>
  )
}