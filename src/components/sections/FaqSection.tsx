import { homeFaqs } from '../../config/site'
import { FaqAccordion } from '../faq/FaqAccordion'

export function FaqSection() {
  return (
    <section
      id="faq"
      className="scroll-mt-28 py-16 md:py-20"
      aria-labelledby="home-faq-heading"
    >
      <FaqAccordion block={homeFaqs} idPrefix="home-faq" defaultOpenIndex={0} />
    </section>
  )
}