import { Link, Navigate, useLocation } from 'react-router-dom'
import { FaqAccordion } from '../components/faq/FaqAccordion'
import { SpokeArticleBody } from '../components/orderEntry/SpokeArticleBody'
import { ContentPageLayout } from '../components/layout/ContentPageLayout'
import { JsonLd } from '../components/seo/JsonLd'
import { primaryCta, seo, staffAssessmentBookHref } from '../config/site'
import { getDistributionVertical, type DistributionVerticalId } from '../content/distributionVerticals'
import { usePageMeta } from '../hooks/usePageMeta'
import { faqPageJsonLd, webPageJsonLd } from '../lib/structuredData'
import { GuidePhoto } from '../components/guides/GuidePhoto'
import { getGuideImagery } from '../content/guideImagery'
import { parseSpokeMarkdown } from '../lib/parseSpokeMarkdown'

const VERTICAL_BY_PATH: Record<string, DistributionVerticalId> = {
  '/distribution/food': 'food',
  '/distribution/parts': 'parts',
}

export function DistributionVerticalPage() {
  const { pathname } = useLocation()
  const verticalId = VERTICAL_BY_PATH[pathname]
  const vertical = verticalId ? getDistributionVertical(verticalId) : undefined
  usePageMeta(vertical?.seo ?? seo.distribution)

  if (!vertical) {
    return <Navigate to="/distribution" replace />
  }

  const blocks = parseSpokeMarkdown(vertical.bodyMarkdown)
  const faqSchema = vertical.faqs.items.map((item) => ({
    question: item.question,
    answer: item.answer,
  }))
  const imagery = getGuideImagery(vertical.seo.path)

  return (
    <ContentPageLayout
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Distribution', href: '/distribution' },
        { label: vertical.eyebrow },
      ]}
      eyebrow={vertical.eyebrow}
      title={vertical.title}
      intro={vertical.intro}
      heroImage={imagery?.hero}
    >
      <JsonLd data={webPageJsonLd(vertical.seo.path, vertical.seo.title, vertical.seo.description)} />
      <JsonLd data={faqPageJsonLd(faqSchema)} />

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
          to="/distribution"
          className="pixel-border inline-flex min-h-11 items-center bg-paper px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink"
        >
          Distribution hub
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

      <section className="mt-16 border-t border-line py-4" aria-labelledby={`${vertical.id}-faq-heading`}>
        <FaqAccordion block={vertical.faqs} idPrefix={`${vertical.id}-faq`} defaultOpenIndex={0} />
      </section>
    </ContentPageLayout>
  )
}