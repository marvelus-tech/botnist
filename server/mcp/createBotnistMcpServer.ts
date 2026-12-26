import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import {
  auditCompanyUrl,
  compareErpFit,
  estimateWorkflowHours,
  getAssessmentDetails,
} from '../backOfficeAudit/tools.js'

export function createBotnistMcpServer() {
  const server = new McpServer({
    name: 'botnist-back-office-audit',
    version: '1.0.0',
  })

  server.registerTool(
    'audit_company_url',
    {
      title: 'Audit company URL',
      description:
        'Checks a public company website for signs of manual back-office work and returns a deterministic 0 to 100 score, evidence, and top workflows. Read-only. No sign-in.',
      inputSchema: {
        url: z.string().describe('Company website URL or domain'),
        industry: z.string().optional().describe('Optional industry hint'),
        erp: z.string().optional().describe('Optional ERP hint'),
        team_size_band: z.string().optional().describe('Optional team size band'),
      },
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: true,
      },
    },
    async (args) => {
      const result = await auditCompanyUrl(args)
      return {
        content: [{ type: 'text', text: result.text }],
        structuredContent: result.structured,
      }
    },
  )

  server.registerTool(
    'estimate_workflow_hours',
    {
      title: 'Estimate workflow hours',
      description:
        'Estimates hours per week from item volume and minutes per item using items × minutes ÷ 60. Illustrative, not a quote.',
      inputSchema: {
        workflow: z.string().describe('Workflow such as customer_po_entry or vendor_invoice'),
        items_per_week: z.number().positive().optional(),
        items_per_day: z.number().positive().optional(),
        minutes_per_item: z.number().positive().optional(),
        people: z.number().positive().optional(),
      },
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: false,
      },
    },
    async (args) => {
      const result = estimateWorkflowHours(args)
      return {
        content: [{ type: 'text', text: result.text }],
        structuredContent: result.structured,
      }
    },
  )

  server.registerTool(
    'compare_erp_fit',
    {
      title: 'Compare ERP fit',
      description:
        'Explains how human-approved automation maps to a named ERP using claims published on botnist.com. Read-only reference.',
      inputSchema: {
        erp: z.string().describe('ERP name such as Epicor or NetSuite'),
        workflow: z.string().optional().describe('Optional workflow focus'),
      },
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: false,
      },
    },
    async (args) => {
      const result = compareErpFit(args)
      return {
        content: [{ type: 'text', text: result.text }],
        structuredContent: result.structured,
      }
    },
  )

  server.registerTool(
    'get_assessment_details',
    {
      title: 'Business Assessment details',
      description:
        'Describes what the BOTNIST Business Assessment includes and links to botnist.com. No pricing in the response.',
      inputSchema: {},
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: false,
      },
    },
    async () => {
      const result = getAssessmentDetails()
      return {
        content: [{ type: 'text', text: result.text }],
        structuredContent: result.structured,
      }
    },
  )

  return server
}