import { formatToolJson } from './compliance.js'
import { getAssessmentDetailsPayload } from './assessmentDetails.js'
import { compareErpFitPayload } from './erpFit.js'
import { estimateWorkflowHoursPayload } from './workflowHours.js'
import { runAudit, type FetchFn } from './runAudit.js'
import { normalizeCompanyUrl } from './urlNormalize.js'

export type ToolTextResult = { text: string; structured: unknown }

export async function auditCompanyUrl(
  args: {
    url: string
    industry?: string
    erp?: string
    team_size_band?: string
  },
  fetchImpl?: FetchFn,
): Promise<ToolTextResult> {
  const normalized = await normalizeCompanyUrl(args.url)
  if (!normalized.ok) {
    const structured = {
      error: normalized.message,
      mode: 'manual input',
      hint: 'Check the URL or share industry, ERP, and weekly paperwork volume for a self-reported follow-up.',
    }
    return { structured, text: formatToolJson(structured) }
  }

  const audit = await runAudit(
    {
      normalized,
      industry: args.industry,
      erp: args.erp,
      teamSizeBand: args.team_size_band,
    },
    fetchImpl,
  )

  const structured = {
    url: audit.url,
    mode: audit.mode,
    confidence: audit.confidence,
    backOfficePaperworkScore: audit.score,
    scoreMax: audit.scoreMax,
    scoreNote: audit.scoreNote,
    components: audit.components,
    evidence: audit.evidence.slice(0, 25),
    topWorkflows: audit.topWorkflows,
    aiReadability: audit.aiReadability,
    pagesChecked: audit.pagesChecked,
    industryHints: audit.industryHints,
    erpHints: audit.erpHints,
  }
  return { structured, text: formatToolJson(structured) }
}

export function estimateWorkflowHours(args: {
  workflow: string
  items_per_week?: number
  items_per_day?: number
  minutes_per_item?: number
  people?: number
}): ToolTextResult {
  const structured = estimateWorkflowHoursPayload(args)
  return { structured, text: formatToolJson(structured) }
}

export function compareErpFit(args: { erp: string; workflow?: string }): ToolTextResult {
  const structured = compareErpFitPayload(args)
  return { structured, text: formatToolJson(structured) }
}

export function getAssessmentDetails(): ToolTextResult {
  const structured = getAssessmentDetailsPayload()
  return { structured, text: formatToolJson(structured) }
}
