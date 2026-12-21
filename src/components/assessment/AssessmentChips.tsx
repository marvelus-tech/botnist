import { staffAssessmentPage } from '../../config/site'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentChips() {
  const { chips } = staffAssessmentPage
  return (
    <AssessmentSection className="!py-10 md:!py-12">
      <ul className="flex flex-wrap justify-center gap-3 md:gap-4">
        {chips.map((chip) => (
          <li key={chip} className="tag-label px-1 py-1">
            {chip}
          </li>
        ))}
      </ul>
    </AssessmentSection>
  )
}