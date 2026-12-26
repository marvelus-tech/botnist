import { Link } from 'react-router-dom'
import { ContentPageLayout } from '../components/layout/ContentPageLayout'
import { JsonLd } from '../components/seo/JsonLd'
import { primaryCta, seo, social } from '../config/site'
import { factsPageContent } from '../content/factsPage'
import { usePageMeta } from '../hooks/usePageMeta'
import { faqPageJsonLd, webPageJsonLd } from '../lib/structuredData'

export function FactsPage() {
  usePageMeta(seo.facts)

  return (
    <ContentPageLayout
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Facts' },
      ]}
      eyebrow={factsPageContent.eyebrow}
      title={factsPageContent.title}
      intro={factsPageContent.intro}
      articleDates={{ published: '2026-12-01', modified: factsPageContent.dateModified }}
    >
      <JsonLd
        data={[
          webPageJsonLd(seo.facts.path, seo.facts.title, seo.facts.description),
          faqPageJsonLd(
            factsPageContent.items.map((item) => ({
              question: item.question,
              answer: item.answer,
            })),
          ),
        ]}
      />

      <dl className="mt-10 max-w-3xl space-y-10">
        {factsPageContent.items.map((item) => (
          <div key={item.question} className="border-t border-line pt-8 first:border-t-0 first:pt-0">
            <dt className="font-display text-xl text-ink md:text-2xl">{item.question}</dt>
            <dd className="mt-3 text-base leading-relaxed text-muted">{item.answer}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-14 max-w-3xl border-t border-line pt-10" aria-labelledby="facts-next-heading">
        <h2 id="facts-next-heading" className="font-display text-2xl text-ink">
          Go deeper
        </h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">
          <li>
            <Link to="/order-entry" className="text-ink underline underline-offset-2">
              Order entry hub
            </Link>{' '}
            and ERP-specific guides
          </li>
          <li>
            <Link to="/assessment" className="text-ink underline underline-offset-2">
              Business Assessment
            </Link>{' '}
            pricing and deliverables
          </li>
          <li>
            <Link to="/sample-order-entry" className="text-ink underline underline-offset-2">
              Sample order-entry workflow
            </Link>
          </li>
          <li>
            <Link to="/privacy" className="text-ink underline underline-offset-2">
              Privacy and data handling
            </Link>
          </li>
          <li>
            <Link to={primaryCta.href} className="text-ink underline underline-offset-2">
              {primaryCta.label}
            </Link>
          </li>
        </ul>
        <p className="mt-6 text-sm text-muted">
          {social.email} ·{' '}
          <a href={social.instagramUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">
            Instagram {social.instagramHandle}
          </a>{' '}
          ·{' '}
          <a href={social.xUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">
            X {social.xHandle}
          </a>
        </p>
      </section>
    </ContentPageLayout>
  )
}