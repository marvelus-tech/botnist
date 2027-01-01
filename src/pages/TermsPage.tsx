import { Link } from 'react-router-dom'
import { SiteChromeWidth } from '../components/layout/SiteChromeWidth'
import { SiteFooter } from '../components/layout/SiteFooter'
import { SiteShell } from '../components/layout/SiteShell'
import { JsonLd } from '../components/seo/JsonLd'
import { seo, social } from '../config/site'
import { usePageMeta } from '../hooks/usePageMeta'
import { webPageJsonLd } from '../lib/structuredData'

export function TermsPage() {
  usePageMeta(seo.terms)

  return (
    <SiteShell showSideNav={false}>
      <JsonLd data={webPageJsonLd(seo.terms.path, seo.terms.title, seo.terms.description)} />
      <div className="flex flex-1 flex-col">
        <SiteChromeWidth className="flex-1">
          <article className="max-w-2xl py-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Legal</p>
          <h1 className="font-display mt-3 text-4xl">Terms of Service</h1>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-widest text-muted">Last updated: December 26, 2026</p>

          <div className="mt-8 space-y-6 text-base leading-relaxed text-muted">
            <p>
              These terms apply to botnist.com and the free <strong className="text-ink">BOTNIST Back-Office Audit</strong>{' '}
              tool (including the ChatGPT plugin that connects to our MCP server). By using the site or the tool, you agree
              to these terms.
            </p>

            <section aria-labelledby="terms-service">
              <h2 id="terms-service" className="font-display text-2xl text-ink">
                The service
              </h2>
              <p className="mt-3">
                BOTNIST publishes educational content about operations automation and offers paid professional services
                described on the site. The Back-Office Audit tool inspects public web pages you choose and returns a
                deterministic score, evidence list, and workflow suggestions. It is read-only and does not access your ERP,
                email, or private systems.
              </p>
            </section>

            <section aria-labelledby="terms-acceptable">
              <h2 id="terms-acceptable" className="font-display text-2xl text-ink">
                Acceptable use
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5">
                <li>Only submit URLs you are allowed to test (your company or with permission).</li>
                <li>Do not use the tool to harass, overload, or scrape sites in violation of their terms.</li>
                <li>Do not attempt to bypass security controls on botnist.com or the MCP endpoint.</li>
              </ul>
            </section>

            <section aria-labelledby="terms-disclaimer">
              <h2 id="terms-disclaimer" className="font-display text-2xl text-ink">
                Disclaimers
              </h2>
              <p className="mt-3">
                Audit scores and hour illustrations are prioritization aids, not guarantees of savings, headcount reduction,
                or ERP fit. Outputs may be incomplete when a site blocks bots, requires JavaScript, or hides content from
                public pages. Professional services are governed by separate statements of work when you hire BOTNIST.
              </p>
            </section>

            <section aria-labelledby="terms-liability">
              <h2 id="terms-liability" className="font-display text-2xl text-ink">
                Limitation of liability
              </h2>
              <p className="mt-3">
                To the fullest extent permitted by law, BOTNIST is not liable for indirect or consequential damages arising
                from use of the free tool or site content. Our total liability for any claim related to the free tool is
                limited to one hundred US dollars.
              </p>
            </section>

            <section aria-labelledby="terms-changes">
              <h2 id="terms-changes" className="font-display text-2xl text-ink">
                Changes and contact
              </h2>
              <p className="mt-3">
                We may update these terms. Continued use after changes means you accept the updated terms. Questions:{' '}
                <a href={`mailto:${social.email}`} className="text-ink underline underline-offset-2">
                  {social.email}
                </a>
                . See also our{' '}
                <Link to="/privacy" className="text-ink underline underline-offset-2">
                  privacy policy
                </Link>
                .
              </p>
            </section>
          </div>

          <Link
            to="/"
            className="mt-10 inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-widest underline decoration-1 underline-offset-4"
          >
            Back to home
          </Link>
          </article>
        </SiteChromeWidth>
        <SiteFooter />
      </div>
    </SiteShell>
  )
}