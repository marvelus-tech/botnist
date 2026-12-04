import { staffAssessmentPage } from '../../config/site'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentOutcomeQuote() {
  return (
    <AssessmentSection>
      <blockquote className="mx-auto max-w-4xl text-center">
        <p className="font-display text-3xl leading-snug text-balance md:text-4xl">
          {staffAssessmentPage.outcomeQuote}
        </p>
      </blockquote>
    </AssessmentSection>
  )
}