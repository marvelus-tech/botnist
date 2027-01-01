import type { GuidePhotoProps } from '../components/guides/GuidePhoto'

export type GuideImageryEntry = {
  hero?: GuidePhotoProps
  inline?: GuidePhotoProps
}

/** Column-width guide photos keyed by canonical path. Captions reuse existing guide language. */
export const guideImageryByPath: Record<string, GuideImageryEntry> = {
  '/manufacturing': {
    hero: {
      src: '/guides/manufacturing-hero.webp',
      alt: 'Manufacturing floor with operators and production lines',
      caption: 'Shop floor before the pick ticket matches the PO',
      priority: true,
    },
    inline: {
      src: '/guides/order-desk-inline.webp',
      alt: 'Order desk reviewing paperwork beside monitors',
      caption: 'Order desk intake before ERP post',
    },
  },
  '/distribution': {
    hero: {
      src: '/guides/distribution-hero.webp',
      alt: 'Warehouse aisle with pallets and picking activity',
      caption: 'Warehouse intake before the ERP line posts',
      priority: true,
    },
    inline: {
      src: '/guides/order-entry-hub-inline.webp',
      alt: 'Operations team reviewing orders at a shared desk',
      caption: 'Branch and DC teams share the same PDF path',
    },
  },
  '/distribution/food': {
    hero: {
      src: '/guides/food-hero.webp',
      alt: 'Cold storage and food distribution staging area',
      caption: 'Lots, dates, and catch weight on every line',
      priority: true,
    },
    inline: {
      src: '/guides/order-desk-inline.webp',
      alt: 'Order desk validating distributor paperwork',
      caption: 'Review before the lot posts to ERP',
    },
  },
  '/distribution/parts': {
    hero: {
      src: '/guides/parts-hero.webp',
      alt: 'Industrial parts shelving in a distributor warehouse',
      caption: 'Supersessions and cores slow branch intake',
      priority: true,
    },
    inline: {
      src: '/guides/order-entry-hub-inline.webp',
      alt: 'Parts desk comparing PO lines to catalog screens',
      caption: 'Branch stock checks before post',
    },
  },
  '/order-entry': {
    hero: {
      src: '/guides/order-desk-inline.webp',
      alt: 'Team reviewing customer purchase orders at workstations',
      caption: 'Review-first intake across ERP stacks',
      priority: true,
    },
    inline: {
      src: '/guides/distribution-hero.webp',
      alt: 'Distribution team moving pallets toward staging',
      caption: 'Same evidence path for plants and DCs',
    },
  },
  '/field-notes/trust-before-you-automate-repeat-work': {
    hero: {
      src: '/guides/manufacturing-hero.webp',
      alt: 'Operators and supervisors on a manufacturing line',
      caption: 'Trust before autopost fantasy',
      priority: true,
    },
    inline: {
      src: '/guides/field-notes-trust-inline.webp',
      alt: 'Supervisor and buyer discussing paperwork at a desk',
      caption: 'Human review still owns the keystrokes',
    },
  },
  '/field-notes/how-to-know-your-agent-works': {
    hero: {
      src: '/guides/erp-spoke-hero.webp',
      alt: 'Operations lead reviewing workflow metrics on screen',
      caption: 'Eval discipline before full rollout',
      priority: true,
    },
    inline: {
      src: '/guides/field-notes-agent-inline.webp',
      alt: 'Team walking through an agent checklist at a monitor',
      caption: 'Evidence beats dashboard vanity metrics',
    },
  },
}

const erpSpokeHero = {
  src: '/guides/erp-spoke-hero.webp',
  alt: 'ERP order entry desk with monitors and customer paperwork',
  caption: 'Your team approves, then ERP writes',
  priority: true,
} satisfies GuidePhotoProps

const erpInlineBySlug: Record<string, GuidePhotoProps> = {
  netsuite: {
    src: '/guides/erp-netsuite-inline.webp',
    alt: 'NetSuite order screen beside printed PO',
    caption: 'NetSuite line match before post',
  },
  epicor: {
    src: '/guides/erp-epicor-inline.webp',
    alt: 'Epicor workstation with shop paperwork',
    caption: 'Epicor job release waits on clean lines',
  },
  quickbooks: {
    src: '/guides/erp-quickbooks-inline.webp',
    alt: 'QuickBooks sales order with email PO',
    caption: 'QuickBooks teams still read the PDF',
  },
  acumatica: {
    src: '/guides/erp-acumatica-inline.webp',
    alt: 'Acumatica screen with handwritten markup',
    caption: 'Acumatica branch intake stays human-led',
  },
  sage: {
    src: '/guides/erp-sage-inline.webp',
    alt: 'Sage order desk with fax and email POs',
    caption: 'Sage stacks need the same review gate',
  },
  servicetitan: {
    src: '/guides/erp-servicetitan-inline.webp',
    alt: 'Service dispatch board beside intake forms',
    caption: 'Field service tickets before dispatch',
  },
  'edi-vs-human-review': {
    src: '/guides/erp-edi-vs-human-review-inline.webp',
    alt: 'EDI exception queue beside human review tray',
    caption: 'EDI exceptions still land on humans',
  },
  'ocr-needs-human-review': {
    src: '/guides/erp-ocr-needs-human-review-inline.webp',
    alt: 'OCR output on screen with reviewer corrections',
    caption: 'OCR proposes, ops approves',
  },
}

for (const slug of Object.keys(erpInlineBySlug)) {
  guideImageryByPath[`/order-entry/${slug}`] = {
    hero: erpSpokeHero,
    inline: erpInlineBySlug[slug],
  }
}

export function getGuideImagery(pathname: string): GuideImageryEntry | undefined {
  return guideImageryByPath[pathname]
}