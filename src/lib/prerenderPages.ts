import { backOfficeAuditPage, orderEntryHoursCalculatorPage, seo, site, type RouteSeo } from '../config/site'
import { distributionVerticals } from '../content/distributionVerticals'
import { fieldNoteArticles } from '../content/fieldNotes'
import { industryFaqForSchema, industryLandings } from '../content/industryLandings'
import { orderEntrySpokes } from '../content/orderEntrySpokes'
import { factsFaqsForSchema } from '../content/factsPage'
import {
  assessmentFaqJsonLd,
  assessmentServiceJsonLd,
  faqPageJsonLd,
  fieldNoteArticleJsonLd,
  fieldNotesHubJsonLd,
  homeFaqJsonLd,
  orderEntryFaqJsonLd,
  orderEntryHubCollectionJsonLd,
  orderEntrySpokeArticleJsonLd,
  orderEntrySpokeFaqJsonLd,
  organizationJsonLd,
  sampleOrderEntryHowToJsonLd,
  webPageJsonLd,
  webSiteJsonLd,
} from './structuredData'

export type PrerenderPage = {
  path: string
  out: string
  title: string
  description: string
  ogImage?: string
  jsonLd: unknown[]
  robots?: string
  includeCanonical?: boolean
  article?: { published: string; modified: string }
}

function outForPath(path: string): string {
  if (path === '/') return 'index.html'
  return `${path.replace(/^\//, '')}/index.html`
}

function entry(routeSeo: RouteSeo, jsonLd: unknown[]): PrerenderPage {
  return {
    path: routeSeo.path,
    out: outForPath(routeSeo.path),
    title: routeSeo.title,
    description: routeSeo.description,
    ogImage: routeSeo.ogImage,
    jsonLd,
  }
}

/** Indexable routes (27 URLs in sitemap). Single source for build-time HTML head injection. */
export function getPrerenderPages(): PrerenderPage[] {
  const pages: PrerenderPage[] = [
    entry(seo.home, [organizationJsonLd(), webSiteJsonLd(), homeFaqJsonLd()]),
    entry(seo.facts, [
      webPageJsonLd(seo.facts.path, seo.facts.title, seo.facts.description),
      faqPageJsonLd(factsFaqsForSchema()),
    ]),
    entry(seo.staffAssessment, [assessmentFaqJsonLd(), assessmentServiceJsonLd()]),
    entry(seo.hire, [webPageJsonLd(seo.hire.path, seo.hire.title, seo.hire.description)]),
    entry(seo.privacy, [webPageJsonLd(seo.privacy.path, seo.privacy.title, seo.privacy.description)]),
    entry(seo.terms, [webPageJsonLd(seo.terms.path, seo.terms.title, seo.terms.description)]),
    entry(seo.backOfficeAudit, [
      webPageJsonLd(seo.backOfficeAudit.path, seo.backOfficeAudit.title, seo.backOfficeAudit.description),
      faqPageJsonLd(
        backOfficeAuditPage.faqs.items.map((item) => ({
          question: item.question,
          answer: item.answer,
        })),
      ),
    ]),
    entry(seo.fieldNotes, [fieldNotesHubJsonLd()]),
    entry(seo.results, [webPageJsonLd(seo.results.path, seo.results.title, seo.results.description)]),
    entry(seo.sampleReport, [
      webPageJsonLd(seo.sampleReport.path, seo.sampleReport.title, seo.sampleReport.description),
    ]),
    entry(seo.sampleOrderEntry, [
      webPageJsonLd(
        seo.sampleOrderEntry.path,
        seo.sampleOrderEntry.title,
        seo.sampleOrderEntry.description,
      ),
      sampleOrderEntryHowToJsonLd(),
    ]),
    entry(seo.orderEntry, [
      webPageJsonLd(seo.orderEntry.path, seo.orderEntry.title, seo.orderEntry.description),
      orderEntryFaqJsonLd(),
      orderEntryHubCollectionJsonLd(),
    ]),
    entry(seo.orderEntryHoursCalculator, [
      webPageJsonLd(
        seo.orderEntryHoursCalculator.path,
        seo.orderEntryHoursCalculator.title,
        seo.orderEntryHoursCalculator.description,
      ),
      faqPageJsonLd(
        orderEntryHoursCalculatorPage.faqs.items.map((item) => ({
          question: item.question,
          answer: item.answer,
        })),
      ),
    ]),
  ]

  for (const article of fieldNoteArticles) {
    const modified = article.dateModified ?? article.publishedAt
    pages.push({
      ...entry(article.seo, [fieldNoteArticleJsonLd(article)]),
      article: { published: article.publishedAt, modified },
    })
  }

  for (const spoke of orderEntrySpokes) {
    const jsonLd: unknown[] = [orderEntrySpokeArticleJsonLd(spoke)]
    if (spoke.faqForSchema.length > 0) {
      jsonLd.push(orderEntrySpokeFaqJsonLd(spoke))
    }
    pages.push({
      ...entry(spoke.seo, jsonLd),
      article: { published: spoke.publishedAt, modified: spoke.dateModified },
    })
  }

  for (const landing of industryLandings) {
    pages.push(
      entry(landing.seo, [
        webPageJsonLd(landing.seo.path, landing.seo.title, landing.seo.description),
        faqPageJsonLd(industryFaqForSchema(landing)),
      ]),
    )
  }

  for (const vertical of distributionVerticals) {
    pages.push(
      entry(vertical.seo, [
        webPageJsonLd(vertical.seo.path, vertical.seo.title, vertical.seo.description),
        faqPageJsonLd(
          vertical.faqs.items.map((item) => ({
            question: item.question,
            answer: item.answer,
          })),
        ),
      ]),
    )
  }

  if (pages.length !== 27) {
    throw new Error(`prerender manifest: expected 27 routes, got ${pages.length}`)
  }

  // Sanity: canonical base matches site config
  if (!site.canonicalUrl.startsWith('https://')) {
    throw new Error(`prerender manifest: invalid canonicalUrl ${site.canonicalUrl}`)
  }

  return pages
}

/** Branded 404 shell for unknown URLs (not in sitemap). */
export function getNotFoundPrerenderPage(): PrerenderPage {
  return {
    path: seo.notFound.path,
    out: '404.html',
    title: seo.notFound.title,
    description: seo.notFound.description,
    jsonLd: [],
    robots: 'noindex, follow',
    includeCanonical: false,
  }
}