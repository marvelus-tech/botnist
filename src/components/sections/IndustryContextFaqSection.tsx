import { Link } from 'react-router-dom'
import { industryContextFaq } from '../../config/site'

export function IndustryContextFaqSection() {
  return (
    <section
      className="border-t border-line py-12 md:py-16"
      aria-labelledby="industry-context-faq-heading"
    >
      <div className="mx-auto px-[var(--space-page)]" style={{ maxWidth: 'var(--max-content)' }}>
        <h2 id="industry-context-faq-heading" className="font-display text-2xl md:text-3xl">
          {industryContextFaq.headline}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">{industryContextFaq.intro}</p>
        <p className="mt-3 max-w-2xl text-sm text-muted">
          Need a faster scan?{' '}
          <Link to="/facts" className="text-ink underline underline-offset-2">
            BOTNIST facts and quick answers
          </Link>
          .
        </p>
        <dl className="mt-8 grid gap-8 md:grid-cols-2">
          {industryContextFaq.items.map((item) => (
            <div key={item.question}>
              <dt className="font-body text-base font-semibold text-ink">{item.question}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-muted">{item.answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}