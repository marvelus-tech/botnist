import { Link } from 'react-router-dom'
import { primaryCta } from '../../config/siteNav'

const steps = [
  {
    id: 'book-chat',
    title: 'Book a chat',
    body: 'A short fit conversation on your ERP, order volume, and where paperwork slows the team. No pitch deck.',
    href: primaryCta.href,
    linkLabel: primaryCta.label,
  },
  {
    id: 'assessment',
    title: 'Business Assessment',
    body: 'Confidential interviews, ranked repeat work in hours and dollars, leadership readout, and a demo on redacted documents.',
    href: '/assessment',
    linkLabel: 'See Business Assessment',
  },
  {
    id: 'build-support',
    title: 'Build and support',
    body: 'Custom automations scoped after you see the evidence. Pricing follows the assessment, with optional monthly support.',
    href: '/hire',
    linkLabel: primaryCta.label,
  },
] as const

export function HowWeWorkSection() {
  return (
    <section
      id="how-we-work"
      className="scroll-mt-28 -mx-[var(--space-page)] section-band-sunken border-y border-line-strong px-[var(--space-page)] py-16 md:py-20"
      aria-labelledby="how-we-work-heading"
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">How we work</p>
      <h2 id="how-we-work-heading" className="font-display mt-2 max-w-2xl text-4xl text-balance">
        Start with a free chat. Then we find the evidence for what to build.
      </h2>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {steps.map((step) => (
          <article key={step.id} className="surface-card p-6">
            <h3 className="font-display text-2xl">{step.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted">{step.body}</p>
            <Link
              to={step.href}
              className="mt-5 inline-flex min-h-11 items-center font-mono text-[11px] uppercase tracking-widest text-ink underline decoration-gold decoration-2 underline-offset-4"
            >
              {step.linkLabel}
            </Link>
          </article>
        ))}
      </div>
    </section>
  )
}