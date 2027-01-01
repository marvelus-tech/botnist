import type { GuidePhotoProps } from '../components/guides/GuidePhoto'

export type GuideImageryEntry = {
  hero?: GuidePhotoProps
  inline?: GuidePhotoProps
}

const ALT = {
  manufacturingHero: 'CNC machining floor with steel stock carts',
  distributionHero: 'Pallet racking aisle with a pallet jack',
  foodHero: 'Cold store staging with produce and lot labels',
  partsHero: 'Parts counter with labelled bearing, hose, and filter bins',
  orderDeskInline: 'Order entry screens beside a printed PO',
  orderEntryHubInline: 'Two coworkers reviewing a PO stack and order queue',
  erpSpokeHero: 'Tray of printed and faxed POs',
  fieldNotesTrustInline: 'Signing off a job traveler beside a machined part',
  fieldNotesAgentInline: 'Team reviewing a test checklist',
} as const

/** Keep operators, aisles, desks, and screens in frame under 3:1 / 2:1 crops. */
const objectPositionBySrc: Record<string, string> = {
  '/guides/manufacturing-hero.webp': '50% 62%',
  '/guides/distribution-hero.webp': '50% 50%',
  '/guides/food-hero.webp': '50% 45%',
  '/guides/parts-hero.webp': '50% 42%',
  '/guides/order-desk-inline.webp': '50% 38%',
  '/guides/order-entry-hub-inline.webp': '50% 45%',
  '/guides/erp-spoke-hero.webp': '50% 42%',
  '/guides/field-notes-trust-inline.webp': '50% 48%',
  '/guides/field-notes-agent-inline.webp': '50% 44%',
  '/guides/erp-netsuite-inline.webp': '50% 38%',
  '/guides/erp-epicor-inline.webp': '50% 50%',
  '/guides/erp-quickbooks-inline.webp': '50% 40%',
  '/guides/erp-acumatica-inline.webp': '50% 46%',
  '/guides/erp-sage-inline.webp': '50% 42%',
  '/guides/erp-servicetitan-inline.webp': '50% 36%',
  '/guides/erp-edi-vs-human-review-inline.webp': '50% 40%',
  '/guides/erp-ocr-needs-human-review-inline.webp': '50% 40%',
}

function withObjectPosition(photo: GuidePhotoProps | undefined): GuidePhotoProps | undefined {
  if (!photo) return undefined
  return {
    ...photo,
    objectPosition: photo.objectPosition ?? objectPositionBySrc[photo.src] ?? '50% 50%',
  }
}

/** Column-width guide photos keyed by canonical path. Captions reuse existing guide language. */
export const guideImageryByPath: Record<string, GuideImageryEntry> = {
  '/manufacturing': {
    hero: {
      src: '/guides/manufacturing-hero.webp',
      alt: ALT.manufacturingHero,
      caption: 'Shop floor before the pick ticket matches the PO',
      priority: true,
    },
    inline: {
      src: '/guides/order-desk-inline.webp',
      alt: ALT.orderDeskInline,
      caption: 'Order desk intake before ERP post',
    },
  },
  '/distribution': {
    hero: {
      src: '/guides/distribution-hero.webp',
      alt: ALT.distributionHero,
      caption: 'Warehouse intake before the ERP line posts',
      priority: true,
    },
    inline: {
      src: '/guides/order-entry-hub-inline.webp',
      alt: ALT.orderEntryHubInline,
      caption: 'Branch and DC teams share the same PDF path',
    },
  },
  '/distribution/food': {
    hero: {
      src: '/guides/food-hero.webp',
      alt: ALT.foodHero,
      caption: 'Lots, dates, and catch weight on every line',
      priority: true,
    },
    inline: {
      src: '/guides/order-desk-inline.webp',
      alt: ALT.orderDeskInline,
      caption: 'Review before the lot posts to ERP',
    },
  },
  '/distribution/parts': {
    hero: {
      src: '/guides/parts-hero.webp',
      alt: ALT.partsHero,
      caption: 'Supersessions and cores slow branch intake',
      priority: true,
    },
    inline: {
      src: '/guides/order-entry-hub-inline.webp',
      alt: ALT.orderEntryHubInline,
      caption: 'Branch stock checks before post',
    },
  },
  '/order-entry': {
    hero: {
      src: '/guides/order-desk-inline.webp',
      alt: ALT.orderDeskInline,
      caption: 'Review-first intake across ERP stacks',
      priority: true,
    },
    inline: {
      src: '/guides/distribution-hero.webp',
      alt: ALT.distributionHero,
      caption: 'Same evidence path for plants and DCs',
    },
  },
  '/field-notes/trust-before-you-automate-repeat-work': {
    hero: {
      src: '/guides/manufacturing-hero.webp',
      alt: ALT.manufacturingHero,
      caption: 'Trust before autopost fantasy',
      priority: true,
    },
    inline: {
      src: '/guides/field-notes-trust-inline.webp',
      alt: ALT.fieldNotesTrustInline,
      caption: 'Human review still owns the keystrokes',
    },
  },
  '/field-notes/how-to-know-your-agent-works': {
    hero: {
      src: '/guides/erp-spoke-hero.webp',
      alt: ALT.erpSpokeHero,
      caption: 'Workflow checks before full rollout',
      priority: true,
    },
    inline: {
      src: '/guides/field-notes-agent-inline.webp',
      alt: ALT.fieldNotesAgentInline,
      caption: 'Evidence beats dashboard vanity metrics',
    },
  },
}

const erpSpokeHero = {
  src: '/guides/erp-spoke-hero.webp',
  alt: ALT.erpSpokeHero,
  caption: 'Your team approves, then ERP writes',
  priority: true,
} satisfies GuidePhotoProps

const erpInlineBySlug: Record<string, GuidePhotoProps> = {
  netsuite: {
    src: '/guides/erp-netsuite-inline.webp',
    alt: ALT.orderDeskInline,
    caption: 'NetSuite line match before post',
  },
  epicor: {
    src: '/guides/erp-epicor-inline.webp',
    alt: 'Shop floor terminal with a work order',
    caption: 'Epicor job release waits on clean lines',
  },
  quickbooks: {
    src: '/guides/erp-quickbooks-inline.webp',
    alt: 'Fax and emailed PO on a small office desk',
    caption: 'QuickBooks teams still read the PDF',
  },
  acumatica: {
    src: '/guides/erp-acumatica-inline.webp',
    alt: 'Coworkers at an order queue',
    caption: 'Acumatica branch intake stays human-led',
  },
  sage: {
    src: '/guides/erp-sage-inline.webp',
    alt: ALT.erpSpokeHero,
    caption: 'Sage stacks need the same review gate',
  },
  servicetitan: {
    src: '/guides/erp-servicetitan-inline.webp',
    alt: 'Dispatcher at a technician schedule board',
    caption: 'Field service tickets before dispatch',
  },
  'edi-vs-human-review': {
    src: '/guides/erp-edi-vs-human-review-inline.webp',
    alt: 'EDI exception list with a review sheet',
    caption: 'EDI exceptions still land on humans',
  },
  'ocr-needs-human-review': {
    src: '/guides/erp-ocr-needs-human-review-inline.webp',
    alt: 'Scanned PO beside extracted fields flagged for correction',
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
  const entry = guideImageryByPath[pathname]
  if (!entry) return undefined
  return {
    hero: withObjectPosition(entry.hero),
    inline: withObjectPosition(entry.inline),
  }
}