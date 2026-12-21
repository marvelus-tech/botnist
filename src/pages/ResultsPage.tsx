import { Link } from 'react-router-dom'
import { ContentPageLayout } from '../components/layout/ContentPageLayout'
import { JsonLd } from '../components/seo/JsonLd'
import { WhoYouWorkWithSection } from '../components/sections/TrustContentBlocks'
import { approachSteps, proofMethodology, seo, staffAssessmentBookHref } from '../config/site'
import { usePageMeta } from '../hooks/usePageMeta'
import { webPageJsonLd } from '../lib/structuredData'

export function ResultsPage() {
  usePageMeta(seo.results)

  return (
    <ContentPageLayout
      breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Results' }]}
      eyebrow={proofMethodology.eyebrow}
      title={proofMethodology.headline}
      intro={proofMethodology.intro}
    >
      <JsonLd data={webPageJsonLd(seo.results.path, seo.results.title, seo.results.description)} />

      <section className="py-12 md:py-16" aria-labelledby="approach-heading">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">{approachSteps.eyebrow}</p>
        <h2 id="approach-heading" className="font-display mt-2 text-3xl md:text-4xl">
          {approachSteps.headline}
        </h2>
        <ol className="mt-10 space-y-8">
          {approachSteps.items.map((step) => (
            <li key={step.number} className="flex gap-5 border-l-2 border-ink pl-5">
              <span className="font-mono text-xs uppercase tracking-widest text-muted">{step.number}</span>
              <div>
                <h3 className="font-body text-lg font-semibold">{step.title}</h3>
                <p className="mt-1 max-w-xl text-muted">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-line py-12 md:py-16" aria-labelledby="remeasure-heading">
        <h2 id="remeasure-heading" className="font-display text-3xl">
          {proofMethodology.remeasure.headline}
        </h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted">{proofMethodology.remeasure.body}</p>
      </section>

      <section className="border-t border-line py-12 md:py-16" aria-labelledby="honesty-heading">
        <h2 id="honesty-heading" className="font-display text-3xl">
          {proofMethodology.honesty.headline}
        </h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted">{proofMethodology.honesty.body}</p>
      </section>

      <WhoYouWorkWithSection tone="bordered" />

      <section className="border-t border-line py-12 md:py-16" aria-labelledby="not-promised-heading">
        <h2 id="not-promised-heading" className="font-display text-3xl">
          {proofMethodology.notPromised.headline}
        </h2>
        <ul className="mt-6 max-w-xl list-disc space-y-2 pl-5 text-muted">
          {proofMethodology.notPromised.bullets.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="border-t border-line py-12 md:py-20">
        <div className="flex flex-wrap gap-4">
          <Link
            to={staffAssessmentBookHref}
            className="pixel-border inline-flex min-h-11 items-center bg-ink px-6 py-3 font-mono text-xs uppercase tracking-widest text-paper"
          >
            {proofMethodology.cta.label}
          </Link>
          <Link
            to="/report/sample"
            className="pixel-border inline-flex min-h-11 items-center bg-paper px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink"
          >
            View sample report
          </Link>
        </div>
      </section>
    </ContentPageLayout>
  )
}