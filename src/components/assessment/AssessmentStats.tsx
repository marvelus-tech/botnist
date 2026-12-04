import { staffAssessmentPage } from '../../config/site'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentStats() {
  const { stats } = staffAssessmentPage
  return (
    <AssessmentSection>
      <ul className="grid gap-10 text-center sm:grid-cols-3">
        {stats.map((stat) => (
          <li key={stat.label}>
            <p className="font-display text-4xl md:text-5xl">{stat.value}</p>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">{stat.label}</p>
          </li>
        ))}
      </ul>
    </AssessmentSection>
  )
}