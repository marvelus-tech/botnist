import { staffAssessmentPage } from '../../config/site'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentJourney() {
  const { journey } = staffAssessmentPage

  return (
    <AssessmentSection id={journey.id} ariaLabelledby="assessment-journey-heading" className="scroll-mt-28">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">{journey.eyebrow}</p>
      <h2 id="assessment-journey-heading" className="font-display mt-2 max-w-2xl text-3xl text-balance">
        {journey.headline}
      </h2>
      <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {journey.steps.map((step, index) => (
          <li key={step.title} className="flex flex-col border border-line p-5">
            <p className="font-mono text-[11px] uppercase tracking-widest text-muted">Step {index + 1}</p>
            <h3 className="font-body mt-3 text-lg font-semibold">{step.title}</h3>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted">{step.subtitle}</p>
            <p className="mt-4 flex-1 text-sm leading-relaxed text-muted">{step.body}</p>
          </li>
        ))}
      </ol>
    </AssessmentSection>
  )
}