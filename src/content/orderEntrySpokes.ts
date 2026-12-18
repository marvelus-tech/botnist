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
  operatorsAsk: string
  sources: string[]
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
  path: string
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
  const introBlock = blocks.find((b) => b.type === 'paragraph')
  const dek =
    introBlock?.type === 'paragraph'
      ? introBlock.parts.map((p) => ('value' in p ? p.value : p.label)).join('').slice(0, 280)
      : raw.meta

  return {
    slug: raw.slug,
    erp: raw.erp,
    title: raw.title,
    dek,
    path: spokeSeo.path,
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