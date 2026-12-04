import { staffAssessmentPage } from '../../config/site'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentFaqs() {
  const { faqs } = staffAssessmentPage

  return (
    <AssessmentSection ariaLabelledby="assessment-faqs-heading">
      <div className="mx-auto max-w-2xl">
        <h2
          id="assessment-faqs-heading"
          className="font-display text-center text-3xl text-balance md:text-4xl"
        >
          Common questions
        </h2>
        <div className="mt-10 divide-y divide-ink/15">
          {faqs.map((faq, index) => {
            const panelId = `assessment-faq-panel-${index}`
            const buttonId = `assessment-faq-button-${index}`
            return (
              <details key={faq.question} className="group py-5">
                <summary
                  id={buttonId}
                  className="flex cursor-pointer list-none items-start justify-between gap-4 font-body text-lg font-medium leading-snug marker:content-none [&::-webkit-details-marker]:hidden"
                >
                  <span>{faq.question}</span>
                  <span
                    className="font-mono text-sm text-muted transition-transform group-open:rotate-45"
                    aria-hidden
                  >
                    +
                  </span>
                </summary>
                <p
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className="mt-3 leading-relaxed text-muted"
                >
                  {faq.answer}
                </p>
              </details>
            )
          })}
        </div>
      </div>
    </AssessmentSection>
  )
}