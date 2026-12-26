import { WORKFLOW_LIBRARY, type WorkflowId } from './constants.js'
import { resolveWorkflowId } from './workflowIds.js'

type ErpGuide = {
  slug: string
  summary: string
}

const ERP_GUIDES: Record<string, ErpGuide> = {
  netsuite: {
    slug: 'netsuite',
    summary:
      'Human-reviewed order intake keeps NetSuite as system of record: read the PO, flag mismatches, approve before sales order post.',
  },
  epicor: {
    slug: 'epicor',
    summary:
      'Epicor fits human-approved automation when customer POs arrive as PDFs or email: parse, check, approve, then create or update orders.',
  },
  sage: {
    slug: 'sage',
    summary:
      'Sage sites often mix Visual Integrator files and manual retyping. BOTNIST maps read-and-check steps before anything writes to Sage.',
  },
  acumatica: {
    slug: 'acumatica',
    summary:
      'Acumatica customers still see email POs from smaller buyers. Human review closes the gap between unstructured intake and ERP rows.',
  },
  quickbooks: {
    slug: 'quickbooks',
    summary:
      'QuickBooks teams use human-reviewed intake when order volume outgrows manual entry but full EDI is not justified.',
  },
  servicetitan: {
    slug: 'servicetitan',
    summary:
      'ServiceTitan shops pair field service scheduling with back-office paperwork; human-approved intake covers PO and job paperwork before post.',
  },
}

function normalizeErpKey(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
}

export function compareErpFitPayload(args: { erp: string; workflow?: string }) {
  const erpKey = normalizeErpKey(args.erp)
  const guide =
    Object.entries(ERP_GUIDES).find(([key]) => erpKey.includes(key))?.[1] ??
    ({
      slug: 'order-entry',
      summary:
        'BOTNIST maps human-reviewed read, check, and approve steps before ERP post. See the order entry hub for ERP-specific notes we publish on botnist.com.',
    } satisfies ErpGuide)

  const workflowId: WorkflowId =
    resolveWorkflowId(args.workflow ?? 'customer_po_entry') ?? 'customer_po_entry'
  const workflow = WORKFLOW_LIBRARY[workflowId]

  return {
    erp: args.erp,
    workflow: workflow.title,
    fitSummary: guide.summary,
    automationPattern: workflow.summary,
    erpGuideUrl:
      guide.slug === 'order-entry'
        ? 'https://botnist.com/order-entry'
        : `https://botnist.com/order-entry/${guide.slug}`,
    sampleWorkflowUrl: 'https://botnist.com/sample-order-entry',
    hoursCalculatorUrl: 'https://botnist.com/order-entry/hours-calculator',
    sourceNote: 'Statements reflect botnist.com order entry guides only, not a promise of fit for your environment.',
  }
}