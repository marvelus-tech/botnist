import { ERP_NAMES, ICP_PHRASES, WORKFLOW_LIBRARY, type WorkflowId } from './constants.js'
import type {
  AuditResult,
  Confidence,
  EvidenceItem,
  ScoredComponent,
  WorkflowOpportunity,
} from './types.js'

export type SignalBuckets = {
  orderIntake: boolean
  quoteRfq: boolean
  documentsHeavy: boolean
  apPayments: boolean
  logistics: boolean
  construction: boolean
  portalMention: boolean
  onlineOrdering: boolean
  orderForms: boolean
  hiring: boolean
  icp: boolean
  erpNamed: boolean
  pdfCount: number
}

export function buildEvidenceFromPages(
  pages: { url: string; text: string; quotes: string[] }[],
): EvidenceItem[] {
  const items: EvidenceItem[] = []
  let id = 0
  for (const page of pages) {
    for (const quote of page.quotes.slice(0, 3)) {
      items.push({
        signal: quote.signal,
        page: page.url,
        detail: quote.detail,
      })
      id += 1
      if (id >= 40) return items
    }
  }
  return items
}

export function computeScore(
  buckets: SignalBuckets,
  evidence: EvidenceItem[],
  userErp?: string,
): { score: number; components: ScoredComponent[] } {
  const components: ScoredComponent[] = []

  const icpPoints = buckets.icp ? 20 : 0
  components.push({
    component: 'ICP fit',
    points: icpPoints,
    maxPoints: 20,
    evidenceIds: evidence.filter((e) => e.signal === 'Industry cue').map((e) => e.detail),
  })

  let manual = 0
  if (buckets.orderForms) manual += 12
  if (buckets.quoteRfq) manual += 8
  if (buckets.pdfCount >= 2) manual += 6
  else if (buckets.pdfCount === 1) manual += 3
  if (buckets.orderIntake) manual += 4
  manual = Math.min(manual, 30)
  components.push({
    component: 'Manual intake signals',
    points: manual,
    maxPoints: 30,
    evidenceIds: [],
  })

  let docPoints = 0
  if (buckets.documentsHeavy) docPoints += 8
  if (buckets.logistics) docPoints += 6
  if (buckets.construction) docPoints += 6
  if (buckets.apPayments) docPoints += 4
  docPoints = Math.min(docPoints, 20)
  components.push({
    component: 'Document-heavy workflows',
    points: docPoints,
    maxPoints: 20,
    evidenceIds: [],
  })

  const hirePoints = buckets.hiring ? 15 : 0
  components.push({
    component: 'Hiring for manual admin',
    points: hirePoints,
    maxPoints: 15,
    evidenceIds: [],
  })

  let portalGap = 0
  if (buckets.orderIntake && buckets.onlineOrdering) portalGap = 3
  else if (buckets.orderIntake && buckets.portalMention) portalGap = 5
  else if (buckets.orderIntake) portalGap = 8
  components.push({
    component: 'Portal / EDI gap',
    points: portalGap,
    maxPoints: 10,
    evidenceIds: [],
  })

  const erpPoints = buckets.erpNamed || (userErp && ERP_NAMES.some((e) => userErp.toLowerCase().includes(e))) ? 5 : 0
  components.push({
    component: 'Stated ERP in ICP list',
    points: erpPoints,
    maxPoints: 5,
    evidenceIds: [],
  })

  const score = components.reduce((sum, c) => sum + c.points, 0)
  return { score: Math.min(score, 100), components }
}

export function confidenceFromPages(innerCount: number, mode: AuditResult['mode']): Confidence {
  if (mode === 'limited read' || mode === 'manual input' || mode === 'self-reported') return 'Low'
  if (innerCount >= 4) return 'High'
  if (innerCount >= 1) return 'Medium'
  return 'Low'
}

export function pickTopWorkflows(buckets: SignalBuckets, evidence: EvidenceItem[]): WorkflowOpportunity[] {
  const scores: { id: WorkflowId; weight: number }[] = [
    { id: 'customer_po_entry', weight: buckets.orderIntake ? 5 : buckets.pdfCount > 0 ? 3 : 0 },
    { id: 'vendor_invoice', weight: buckets.apPayments ? 5 : 0 },
    { id: 'quote_rfq', weight: buckets.quoteRfq ? 5 : 0 },
    { id: 'dispatch_bol', weight: buckets.logistics ? 4 : 0 },
    { id: 'construction_submittals', weight: buckets.construction ? 4 : 0 },
    { id: 'credit_application', weight: buckets.documentsHeavy ? 2 : 0 },
  ]

  const ranked = scores
    .filter((s) => s.weight > 0)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 3)

  if (ranked.length === 0) {
    ranked.push({ id: 'customer_po_entry', weight: 1 })
    ranked.push({ id: 'quote_rfq', weight: 1 })
    ranked.push({ id: 'vendor_invoice', weight: 1 })
  }

  return ranked.map((row, index) => {
    const lib = WORKFLOW_LIBRARY[row.id]
    const related = evidence.filter((e) =>
      lib.evidenceKeys.some((k) => e.signal.toLowerCase().includes(k.replace('_', ' '))),
    )
    return {
      rank: index + 1,
      workflowId: row.id,
      title: lib.title,
      why: related[0]?.detail ?? 'Public pages checked did not show a stronger signal; this is a common starting workflow.',
      automationSummary: lib.summary,
      learnMoreUrl: `https://botnist.com${lib.botnistPath}`,
      evidence: related.slice(0, 3),
    }
  })
}

export function detectIcp(text: string): boolean {
  const lower = text.toLowerCase()
  return ICP_PHRASES.some((p) => lower.includes(p))
}

export function detectErp(text: string, userErp?: string): boolean {
  const lower = `${text} ${userErp ?? ''}`.toLowerCase()
  return ERP_NAMES.some((name) => lower.includes(name))
}