import { Link, Navigate, useLocation } from 'react-router-dom'
import { FaqAccordion } from '../components/faq/FaqAccordion'
import { GuidePhoto } from '../components/guides/GuidePhoto'
import { OrderEntrySpokeCard } from '../components/orderEntry/OrderEntrySpokeCard'
import { SpokeArticleBody } from '../components/orderEntry/SpokeArticleBody'
import { ContentPageLayout } from '../components/layout/ContentPageLayout'
import { JsonLd } from '../components/seo/JsonLd'
import { primaryCta, seo, staffAssessmentBookHref } from '../config/site'
import {
  getIndustryLanding,
  industryFaqForSchema,
  type IndustryLandingId,
} from '../content/industryLandings'
import { orderEntrySpokes } from '../content/orderEntrySpokes'
import { usePageMeta } from '../hooks/usePageMeta'
import { faqPageJsonLd, webPageJsonLd } from '../lib/structuredData'
import { getGuideImagery } from '../content/guideImagery'
import { parseSpokeMarkdown } from '../lib/parseSpokeMarkdown'

const LANDING_BY_PATH: Record<string, IndustryLandingId> = {
  '/manufacturing': 'manufacturing',
  '/distribution': 'distribution',
}

export function IndustryLandingPage() {
  const { pathname } = useLocation()
  const landingId = LANDING_BY_PATH[pathname]
  const landing = landingId ? getIndustryLanding(landingId) : undefined
  usePageMeta(landing?.seo ?? seo.orderEntry)

  if (!landing) {
    return <Navigate to="/order-entry" replace />
  }

  const blocks = parseSpokeMarkdown(landing.bodyMarkdown)
  const spokes = landing.erpSpokeSlugs
    .map((slug) => orderEntrySpokes.find((item) => item.slug === slug))
    .filter((item): item is NonNullable<typeof item> => item != null)
  const imagery = getGuideImagery(landing.seo.path)

  return (
    <ContentPageLayout
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Order entry', href: '/order-entry' },
        { label: landing.eyebrow },
      ]}
      eyebrow={landing.eyebrow}
      title={landing.title}
      intro={landing.intro}
      heroImage={imagery?.hero}
    >
      <JsonLd data={webPageJsonLd(landing.seo.path, landing.seo.title, landing.seo.description)} />
      <JsonLd data={faqPageJsonLd(industryFaqForSchema(landing))} />

      <div className="mt-10 flex flex-wrap gap-4">
        <Link
          to="/sample-order-entry"
          className="pixel-border inline-flex min-h-11 items-center bg-ink px-6 py-3 font-mono text-xs uppercase tracking-widest text-paper"
        >
          Try sample workflow
        </Link>
        <Link
          to={staffAssessmentBookHref}
          className="pixel-border inline-flex min-h-11 items-center bg-paper px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink"
        >
          {primaryCta.label}
        </Link>
        <Link
          to="/order-entry/hours-calculator"
          className="pixel-border inline-flex min-h-11 items-center bg-paper px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink"
        >
          Hours calculator
        </Link>
      </div>

      {imagery?.inline ? (
        <div className="mt-10 w-full">
          <GuidePhoto {...imagery.inline} />
        </div>
      ) : null}

      <div className="mt-10 max-w-3xl">
        <SpokeArticleBody blocks={blocks} />
      </div>

      {landing.relatedIndustry ? (
        <p className="mt-10 max-w-3xl text-sm text-muted">
          Also see the{' '}
          <Link to={landing.relatedIndustry.href} className="font-medium text-ink underline underline-offset-2">
            {landing.relatedIndustry.label}
          </Link>
          .
        </p>
      ) : null}

      <section className="mt-16 border-t border-line pt-12" aria-labelledby="industry-verticals-heading">
        <h2 id="industry-verticals-heading" className="font-display text-2xl md:text-3xl">
          Vertical notes
        </h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {landing.verticalLinks.map((item) => (
            <li key={item.href}>
              <Link to={item.href} className="block border border-line p-5 hover:border-ink">
                <span className="font-body text-lg font-semibold text-ink">{item.label}</span>
                <p className="mt-2 text-sm text-muted">{item.dek}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16 border-t border-line pt-12" aria-labelledby="industry-erp-heading">
        <h2 id="industry-erp-heading" className="font-display text-2xl md:text-3xl">
          ERP guides
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {spokes.map((spoke) => (
            <OrderEntrySpokeCard key={spoke.slug} spoke={spoke} />
          ))}
        </div>
      </section>

      <section className="mt-16 border-t border-line py-4" aria-labelledby={`${landing.id}-faq-heading`}>
        <FaqAccordion block={landing.faqs} idPrefix={`${landing.id}-faq`} defaultOpenIndex={0} />
      </section>
    </ContentPageLayout>
  )
}