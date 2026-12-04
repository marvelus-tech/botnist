import { staffAssessmentPage } from '../../config/site'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentProblemMethod() {
  const { problem, method } = staffAssessmentPage

  return (
    <>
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

      <AssessmentSection ariaLabelledby="assessment-method-heading" className="border-y border-line bg-paper/50">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">{method.eyebrow}</p>
        <h2 id="assessment-method-heading" className="font-display mt-2 max-w-2xl text-3xl text-balance">
          {method.headline}
        </h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-2">
          {method.steps.map((step, index) => (
            <li key={step.title} className="border-l-2 border-ink pl-5">
              <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
                {String(index + 1).padStart(2, '0')}
              </p>
              <h3 className="font-body mt-2 text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </AssessmentSection>
    </>
  )
}