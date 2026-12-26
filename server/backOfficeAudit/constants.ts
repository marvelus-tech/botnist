export const USER_AGENT = 'BOTNIST-Audit/1.0 (+https://botnist.com/ai-readability-audit)'

export const ASSESSMENT_URL = 'https://botnist.com/assessment'
export const ASSESSMENT_LINK_LINE =
  'See how a BOTNIST Business Assessment works: https://botnist.com/assessment'

export const MAX_REDIRECTS = 3
export const MAX_PAGES = 12
export const MAX_INNER_PAGES = 8
export const REQUEST_TIMEOUT_MS = 4_000
export const AUDIT_BUDGET_MS = 15_000
export const MAX_BODY_BYTES = 2 * 1024 * 1024
export const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000

export const INNER_LINK_KEYWORDS = [
  'contact',
  'order',
  'quote',
  'rfq',
  'request a quote',
  'download',
  'form',
  'catalog',
  'price list',
  'careers',
  'jobs',
  'portal',
  'login',
  'shipping',
  'returns',
  'terms',
  'about',
  'vendor',
  'invoice',
  'credit',
]

export const ICP_PHRASES = [
  'manufacturer',
  'fabrication',
  'wholesale',
  'distributor',
  'distribution',
  'supply',
  'logistics',
  'freight',
  '3pl',
  'warehouse',
  'contractor',
  'construction',
  'hvac',
  'electrical',
  'plumbing',
  'field service',
]

export const ERP_NAMES = [
  'sage',
  'epicor',
  'acumatica',
  'netsuite',
  'quickbooks',
  'servicetitan',
  'global shop',
  'sap business one',
  'microsoft dynamics',
  'dynamics 365',
  'jobboss',
  'fishbowl',
  'cin7',
  'dear',
]

export const JOB_TITLE_SIGNALS = [
  'order entry',
  'accounts payable',
  'data entry',
  'billing clerk',
  'dispatcher',
  'project coordinator',
  'customer service representative',
]

export type WorkflowId =
  | 'customer_po_entry'
  | 'vendor_invoice'
  | 'quote_rfq'
  | 'dispatch_bol'
  | 'construction_submittals'
  | 'credit_application'

export const WORKFLOW_LIBRARY: Record<
  WorkflowId,
  {
    title: string
    summary: string
    botnistPath: string
    evidenceKeys: string[]
  }
> = {
  customer_po_entry: {
    title: 'Customer purchase order entry',
    summary:
      'PO PDFs and emails are read, checked, and approved before anything posts to your ERP.',
    botnistPath: '/order-entry',
    evidenceKeys: ['order_intake', 'documents', 'portal_gap'],
  },
  vendor_invoice: {
    title: 'Vendor invoice intake and matching',
    summary: 'Vendor invoices and remittance instructions are triaged before AP posts.',
    botnistPath: '/order-entry',
    evidenceKeys: ['ap_payments', 'documents'],
  },
  quote_rfq: {
    title: 'Quote and RFQ intake',
    summary: 'Quote requests and RFQ forms are logged and followed up without inbox drift.',
    botnistPath: '/order-entry',
    evidenceKeys: ['quote_rfq'],
  },
  dispatch_bol: {
    title: 'Dispatch, BOL, and POD paperwork',
    summary: 'Shipping documents and proof of delivery paperwork stay tied to the job.',
    botnistPath: '/sample-order-entry',
    evidenceKeys: ['logistics_docs'],
  },
  construction_submittals: {
    title: 'Construction submittals and job packets',
    summary: 'Submittals, change orders, and job packets are tracked through approval.',
    botnistPath: '/manufacturing',
    evidenceKeys: ['construction_docs'],
  },
  credit_application: {
    title: 'Customer onboarding and credit applications',
    summary: 'Credit apps and onboarding PDFs are processed before the account opens.',
    botnistPath: '/distribution',
    evidenceKeys: ['documents', 'ap_payments'],
  },
}

export const DEFAULT_MINUTES_PER_WORKFLOW: Record<WorkflowId, number> = {
  customer_po_entry: 8,
  vendor_invoice: 6,
  quote_rfq: 10,
  dispatch_bol: 7,
  construction_submittals: 12,
  credit_application: 15,
}