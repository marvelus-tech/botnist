import { primaryCta, seo, staffAssessmentBookHref, type FaqBlock, type RouteSeo } from '../config/site'

import foodBody from './industry/distribution-food.body.md?raw'
import partsBody from './industry/distribution-parts.body.md?raw'

export type DistributionVerticalId = 'food' | 'parts'

export type DistributionVertical = {
  id: DistributionVerticalId
  eyebrow: string
  title: string
  intro: string
  seo: RouteSeo
  bodyMarkdown: string
  faqs: FaqBlock
}

const foodFaqs: FaqBlock = {
  eyebrow: 'FAQ',
  title: 'Food distributor order entry',
  intro: 'Short answers on perishable distribution intake.',
  items: [
    {
      question: 'Does automation change lot tracking or food safety workflows?',
      answer:
        'No. BOTNIST focuses on read, check, and approve before ERP post. Lot capture and compliance steps stay in the systems you already audit.',
    },
    {
      question: 'Where should we start counting hours?',
      answer:
        'Use peak-week order counts and include weight or date verification in minutes per PO. Book a chat when you want role-level ranking across CSR and receiving.',
      cta: { label: 'Hours calculator', href: '/order-entry/hours-calculator' },
    },
  ],
}

const partsFaqs: FaqBlock = {
  eyebrow: 'FAQ',
  title: 'Parts distributor order entry',
  intro: 'Short answers for counter and warehouse teams.',
  items: [
    {
      question: 'We already use supersession tables in spreadsheets. Is that enough?',
      answer:
        'Spreadsheets work until volume grows. Review-first intake flags unmatched lines before post so counters fix alternates in the queue, not on the dock.',
    },
    {
      question: 'Prophet 21 and QuickBooks branches both key orders. Which guide fits?',
      answer:
        'Read the Epicor spoke for P21 stacks and the QuickBooks spoke for branch desks. Assessment helps when both paths share the same leadership team.',
      cta: { label: primaryCta.label, href: staffAssessmentBookHref },
    },
  ],
}

export const distributionVerticals: DistributionVertical[] = [
  {
    id: 'food',
    eyebrow: 'Food distribution',
    title: 'Food distributor order entry from customer PO PDFs',
    intro:
      'Catch weight, dating, and promo pricing make foodservice intake slow. This vertical note links food-specific pain to the distribution hub and ERP guides without replacing your safety programs.',
    seo: seo.distributionFood,
    bodyMarkdown: foodBody,
    faqs: foodFaqs,
  },
  {
    id: 'parts',
    eyebrow: 'Parts distribution',
    title: 'Parts and industrial distributor order entry',
    intro:
      'Supersessions, cores, and branch stock checks dominate the counter queue. See how review-first PO intake maps to Sage, Epicor, NetSuite, and QuickBooks paths you already run.',
    seo: seo.distributionParts,
    bodyMarkdown: partsBody,
    faqs: partsFaqs,
  },
]

export function getDistributionVertical(id: string): DistributionVertical | undefined {
  return distributionVerticals.find((item) => item.id === id)
}