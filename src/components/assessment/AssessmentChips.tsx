import { staffAssessmentPage } from '../../config/site'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentChips() {
  const { chips } = staffAssessmentPage
  return (
    <AssessmentSection className="!py-10 md:!py-12">
      <ul className="flex flex-wrap justify-center gap-3 md:gap-4">
        {chips.map((chip) => (
          <li
            key={chip}
            className="border border-line bg-paper px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink md:text-[11px]"
          >
            {chip}
          </li>
        ))}
      </ul>
    </AssessmentSection>
  )
}