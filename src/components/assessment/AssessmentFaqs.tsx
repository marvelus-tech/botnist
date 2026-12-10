import { staffAssessmentPage } from '../../config/site'
import { FaqAccordion } from '../faq/FaqAccordion'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentFaqs() {
  const { faqs } = staffAssessmentPage

  return (
    <AssessmentSection ariaLabelledby="assessment-faq-heading">
      <div className="mx-auto max-w-3xl">
        <FaqAccordion
          idPrefix="assessment-faq"
          defaultOpenIndex={0}
          block={{
            eyebrow: 'FAQ',
            title: 'Common questions',
            intro:
              'What the assessment includes, how staff time works, and what you keep if you build elsewhere.',
            items: faqs,
          }}
        />
      </div>
    </AssessmentSection>
  )
}