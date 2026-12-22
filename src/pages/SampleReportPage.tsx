import { Link } from 'react-router-dom'
import { ContentPageLayout } from '../components/layout/ContentPageLayout'
import { JsonLd } from '../components/seo/JsonLd'
import { businessAssessmentOfferName, primaryCta, sampleReport, seo } from '../config/site'
import { usePageMeta } from '../hooks/usePageMeta'
import { webPageJsonLd } from '../lib/structuredData'

export function SampleReportPage() {
  usePageMeta(seo.sampleReport)

  return (
    <ContentPageLayout
      breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Sample report' }]}
      eyebrow={sampleReport.eyebrow}
      title={sampleReport.title}
      intro={
        <>
          <p>{sampleReport.disclaimer}</p>
          <p className="mt-4">{sampleReport.summary}</p>
        </>
      }
    >
      <JsonLd
        data={webPageJsonLd(seo.sampleReport.path, seo.sampleReport.title, seo.sampleReport.description)}
      />

      <section className="py-8 md:py-12" aria-labelledby="sample-cover-heading">
        <h2 id="sample-cover-heading" className="sr-only">
          Report preview
        </h2>
        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
          <img
            src={sampleReport.coverImage}
            alt={sampleReport.coverImageAlt}
            className="surface-card w-full object-cover"
            width={1200}
            height={900}
            loading="lazy"
          />
          <div className="surface-card overflow-x-auto">
            <table className="w-full min-w-[320px] text-left text-sm">
              <caption className="sr-only">Ranked repeat tasks, illustrative sample</caption>
              <thead>
                <tr className="border-b border-line bg-paper/80 font-mono text-[10px] uppercase tracking-widest text-muted">
                  <th className="px-4 py-3" scope="col">
                    Rank
                  </th>
                  <th className="px-4 py-3" scope="col">
                    Task
                  </th>
                  <th className="px-4 py-3" scope="col">
                    Role
                  </th>
                  <th className="whitespace-nowrap px-4 py-3" scope="col">
                    Per wk
                  </th>
                  <th className="whitespace-nowrap px-4 py-3" scope="col">
                    Min
                  </th>
                  <th className="whitespace-nowrap px-4 py-3" scope="col">
                    Annual $
                  </th>
                </tr>
              </thead>
              <tbody>
                {sampleReport.rows.map((row) => (
                  <tr key={row.rank} className="border-b border-line last:border-b-0">
                    <td className="px-4 py-3 font-mono text-xs">{row.rank}</td>
                    <td className="px-4 py-3 font-medium">{row.task}</td>
                    <td className="px-4 py-3 text-muted">{row.role}</td>
                    <td className="px-4 py-3 font-mono text-xs">{row.timesPerWeek}</td>
                    <td className="px-4 py-3 font-mono text-xs">{row.minutes}</td>
                    <td className="px-4 py-3 font-mono text-xs">{row.annualDollars}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="mt-8 max-w-2xl text-sm leading-relaxed text-muted">{sampleReport.footnote}</p>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
          Compare this layout to the{' '}
          <Link to="/order-entry" className="font-medium text-ink underline underline-offset-2">
            order entry hub
          </Link>{' '}
          and{' '}
          <Link to="/results" className="font-medium text-ink underline underline-offset-2">
            how we measure results
          </Link>{' '}
          after a build.
        </p>
      </section>

      <section className="border-t border-line py-12 md:py-16">
        <div className="flex flex-wrap gap-4">
          <Link
            to="/assessment"
            className="pixel-border inline-flex min-h-11 items-center bg-ink px-6 py-3 font-mono text-xs uppercase tracking-widest text-paper"
          >
            {businessAssessmentOfferName}
          </Link>
          <Link to={primaryCta.href} className="pixel-border btn-secondary">
            {primaryCta.label}
          </Link>
        </div>
      </section>
    </ContentPageLayout>
  )
}