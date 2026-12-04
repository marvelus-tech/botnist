import { staffAssessmentPage } from '../../config/site'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentScenarioCards() {
  const { scenarios } = staffAssessmentPage
  return (
    <AssessmentSection ariaLabelledby="assessment-scenarios-heading">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Scenarios</p>
      <h2 id="assessment-scenarios-heading" className="font-display mt-2 max-w-2xl text-3xl text-balance">
        How teams use the findings
      </h2>
      <p className="mt-3 max-w-xl text-muted">
        Anonymized patterns from assessment-style work. Not client quotes or logos.
      </p>
      <ul className="mt-12 grid gap-8 md:grid-cols-3">
        {scenarios.map((card) => (
          <li key={card.role} className="flex flex-col border border-line bg-paper p-6">
            <p className="font-mono text-[11px] uppercase tracking-widest">{card.role}</p>
            <h3 className="sr-only">{card.role}</h3>
            <p className="mt-4 text-sm leading-relaxed">
              <span className="font-semibold">Problem: </span>
              {card.problem}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              <span className="font-semibold text-ink">Surfaced: </span>
              {card.surfaced}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              <span className="font-semibold text-ink">Outcome: </span>
              {card.outcome}
            </p>
          </li>
        ))}
      </ul>
    </AssessmentSection>
  )
}