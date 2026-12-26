import type { WorkflowId } from './constants.js'

export type AuditMode = 'full read' | 'partial read' | 'limited read' | 'manual input' | 'self-reported'

export type Confidence = 'High' | 'Medium' | 'Low'

export type EvidenceItem = {
  signal: string
  page: string
  detail: string
}

export type ScoredComponent = {
  component: string
  points: number
  maxPoints: number
  evidenceIds: string[]
}

export type WorkflowOpportunity = {
  rank: number
  workflowId: WorkflowId
  title: string
  why: string
  automationSummary: string
  learnMoreUrl: string
  evidence: EvidenceItem[]
}

export type AiReadabilityNotes = {
  jsonLdTypes: string[]
  hasLlmsTxt: boolean
  hasSitemap: boolean
  robotsAiBots: string[]
  note: string
}

export type AuditResult = {
  url: string
  mode: AuditMode
  confidence: Confidence
  score: number
  scoreMax: number
  scoreNote: string
  components: ScoredComponent[]
  evidence: EvidenceItem[]
  topWorkflows: WorkflowOpportunity[]
  aiReadability: AiReadabilityNotes
  pagesChecked: string[]
  industryHints: string[]
  erpHints: string[]
  selfReported?: {
    industry?: string
    erp?: string
    teamSizeBand?: string
  }
}