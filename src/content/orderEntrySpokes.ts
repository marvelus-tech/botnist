import { seo, type RouteSeo } from '../config/site'
import { faqEntriesFromBlocks, parseSpokeMarkdown } from '../lib/parseSpokeMarkdown'

import acumaticaBody from './order-entry/acumatica.body.md?raw'
import acumaticaMeta from './order-entry/acumatica.meta.json'
import epicorBody from './order-entry/epicor.body.md?raw'
import epicorMeta from './order-entry/epicor.meta.json'
import netsuiteBody from './order-entry/netsuite.body.md?raw'
import netsuiteMeta from './order-entry/netsuite.meta.json'
import quickbooksBody from './order-entry/quickbooks.body.md?raw'
import quickbooksMeta from './order-entry/quickbooks.meta.json'
import sageBody from './order-entry/sage.body.md?raw'
import sageMeta from './order-entry/sage.meta.json'
import servicetitanBody from './order-entry/servicetitan.body.md?raw'
import servicetitanMeta from './order-entry/servicetitan.meta.json'
import ediVsHumanReviewBody from './order-entry/edi-vs-human-review.body.md?raw'
import ediVsHumanReviewMeta from './order-entry/edi-vs-human-review.meta.json'
import ocrNeedsHumanReviewBody from './order-entry/ocr-needs-human-review.body.md?raw'
import ocrNeedsHumanReviewMeta from './order-entry/ocr-needs-human-review.meta.json'

type SpokeMeta = {
  slug: string
  erp: string
  title: string
  meta: string
  heroIntro: string
  shortAnswer: string
  operatorsAsk: string
  sources: string[]
  publishedAt: string
  dateModified: string
}

type RawSpoke = SpokeMeta & { body: string }

const rawSpokes: RawSpoke[] = [
  { ...netsuiteMeta, body: netsuiteBody },
  { ...epicorMeta, body: epicorBody },
  { ...quickbooksMeta, body: quickbooksBody },
  { ...acumaticaMeta, body: acumaticaBody },
  { ...sageMeta, body: sageBody },
  { ...servicetitanMeta, body: servicetitanBody },
  { ...ediVsHumanReviewMeta, body: ediVsHumanReviewBody },
  { ...ocrNeedsHumanReviewMeta, body: ocrNeedsHumanReviewBody },
]

export type OrderEntrySpoke = {
  slug: string
  erp: string
  title: string
  dek: string
  shortAnswer: string
  path: string
  publishedAt: string
  dateModified: string
  operatorsAsk: string
  sources: string[]
  seo: RouteSeo
  bodyMarkdown: string
  faqForSchema: { question: string; answer: string }[]
}

const SPOKE_SEO: Record<string, RouteSeo> = {
  netsuite: seo.orderEntryNetsuite,
  epicor: seo.orderEntryEpicor,
  quickbooks: seo.orderEntryQuickbooks,
  acumatica: seo.orderEntryAcumatica,
  sage: seo.orderEntrySage,
  servicetitan: seo.orderEntryServicetitan,
  'edi-vs-human-review': seo.orderEntryEdiVsHumanReview,
  'ocr-needs-human-review': seo.orderEntryOcrNeedsHumanReview,
}

export const orderEntrySpokes: OrderEntrySpoke[] = rawSpokes.map((raw) => {
  const spokeSeo = SPOKE_SEO[raw.slug]
  const blocks = parseSpokeMarkdown(raw.body)

  return {
    slug: raw.slug,
    erp: raw.erp,
    title: raw.title,
    dek: raw.heroIntro,
    shortAnswer: raw.shortAnswer,
    path: spokeSeo.path,
    publishedAt: raw.publishedAt,
    dateModified: raw.dateModified,
    operatorsAsk: raw.operatorsAsk,
    sources: raw.sources,
    bodyMarkdown: raw.body,
    faqForSchema: faqEntriesFromBlocks(blocks),
    seo: spokeSeo,
  }
})

export function getOrderEntrySpoke(slug: string): OrderEntrySpoke | undefined {
  return orderEntrySpokes.find((spoke) => spoke.slug === slug)
}