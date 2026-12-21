import { primaryCta, seo, staffAssessmentBookHref, type FaqBlock, type RouteSeo } from '../config/site'
import { faqEntriesFromBlocks, parseSpokeMarkdown } from '../lib/parseSpokeMarkdown'

import distributionBody from './industry/distribution.body.md?raw'
import manufacturingBody from './industry/manufacturing.body.md?raw'

export type IndustryLandingId = 'manufacturing' | 'distribution'

export type IndustryLanding = {
  id: IndustryLandingId
  eyebrow: string
  title: string
  intro: string
  seo: RouteSeo
  bodyMarkdown: string
  faqs: FaqBlock
  relatedIndustry?: { label: string; href: string }
  verticalLinks: { label: string; href: string; dek: string }[]
  erpSpokeSlugs: string[]
}

const manufacturingFaqs: FaqBlock = {
  eyebrow: 'FAQ',
  title: 'Manufacturing order entry questions',
  intro: 'Plain answers for plant and CS leaders evaluating manual PO intake.',
  items: [
    {
      question: 'Do we need a customer portal before we automate order entry?',
      answer:
        'No. Most mid-market manufacturers keep email PDF intake. Automation sits between the inbox and your existing ERP sales order screen with approve-then-post.',
    },
    {
      question: 'Which ERP guides should a make-to-order shop read first?',
      answer:
        'Epicor and Sage shops often start with the Epicor and Sage ERP guides on the order entry hub. NetSuite and Acumatica guides cover multi-subsidiary and mixed EDI cases.',
      cta: { label: 'Order entry hub', href: '/order-entry' },
    },
    {
      question: 'How do we estimate hours without a consultant guess?',
      answer:
        'Use the order entry hours calculator with orders per day, minutes per order, and optional headcount. For ranked role-level findings, book a Business Assessment.',
      cta: { label: primaryCta.label, href: staffAssessmentBookHref },
    },
  ],
}

const distributionFaqs: FaqBlock = {
  eyebrow: 'FAQ',
  title: 'Distribution order entry questions',
  intro: 'Answers for wholesale and industrial distributors on PDF intake and ERP post.',
  items: [
    {
      question: 'We already run EDI for big box accounts. Is this still relevant?',
      answer:
        'Yes for the long tail. EDI vs human-reviewed entry explains where EDI ends and PDF email orders still need CSRs. Automation targets the non-EDI volume without ripping out existing maps.',
      cta: { label: 'EDI vs human review', href: '/order-entry/edi-vs-human-review' },
    },
    {
      question: 'Food and parts operations look different. Do you split guidance?',
      answer:
        'Yes. Food distributors see catch weight and lot code pain. Parts counters see supersessions and cores. Read the food and parts pages under distribution for field-specific notes.',
      cta: { label: 'Food distributors', href: '/distribution/food' },
    },
    {
      question: 'Can we see the workflow before procurement?',
      answer:
        'Open the sample order entry page for a mock read, check, and approve queue. Book a chat when you want the same flow on redacted paperwork from your desk.',
      cta: { label: 'Sample workflow', href: '/sample-order-entry' },
    },
  ],
}

export const industryLandings: IndustryLanding[] = [
  {
    id: 'manufacturing',
    eyebrow: 'Manufacturing',
    title: 'Order entry for manufacturers still buried in customer PO PDFs',
    intro:
      'Make-to-stock and make-to-order teams retype buyer documents into Epicor, Sage, NetSuite, and similar ERPs every day. This guide ties shop-floor stakes to the BOTNIST read, check, and approve path before anything posts.',
    seo: seo.manufacturing,
    bodyMarkdown: manufacturingBody,
    faqs: manufacturingFaqs,
    relatedIndustry: { label: 'Distribution guide', href: '/distribution' },
    verticalLinks: [
      {
        label: 'Food distribution',
        href: '/distribution/food',
        dek: 'Catch weight, lots, and cut-off windows on perishable routes.',
      },
      {
        label: 'Parts distribution',
        href: '/distribution/parts',
        dek: 'Supersessions, cores, and branch stock on counter-heavy desks.',
      },
    ],
    erpSpokeSlugs: ['epicor', 'sage', 'netsuite', 'acumatica'],
  },
  {
    id: 'distribution',
    eyebrow: 'Distribution',
    title: 'Wholesale order entry when EDI ends and PDFs keep coming',
    intro:
      'Industrial and wholesale distributors intake hundreds of unique PO layouts from customers who will never join full EDI. Your ERP still needs clean sales orders before picks ship. Here is how to count hours, pick ERP guides, and pilot review-first intake.',
    seo: seo.distribution,
    bodyMarkdown: distributionBody,
    faqs: distributionFaqs,
    relatedIndustry: { label: 'Manufacturing guide', href: '/manufacturing' },
    verticalLinks: [
      {
        label: 'Food distributors',
        href: '/distribution/food',
        dek: 'Variable weight, dating, and promo lines on foodservice POs.',
      },
      {
        label: 'Parts distributors',
        href: '/distribution/parts',
        dek: 'Supersession lookups and will-call routing on industrial POs.',
      },
    ],
    erpSpokeSlugs: ['netsuite', 'epicor', 'sage', 'quickbooks', 'acumatica'],
  },
]

export function getIndustryLanding(id: string): IndustryLanding | undefined {
  return industryLandings.find((item) => item.id === id)
}

export function industryFaqForSchema(landing: IndustryLanding) {
  const blocks = parseSpokeMarkdown(landing.bodyMarkdown)
  const fromBody = faqEntriesFromBlocks(blocks)
  const fromBlock = landing.faqs.items.map((item) => ({
    question: item.question,
    answer: item.answer,
  }))
  return fromBlock.length > 0 ? fromBlock : fromBody
}