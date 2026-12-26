import { DEFAULT_MINUTES_PER_WORKFLOW, type WorkflowId } from './constants.js'

export function resolveWorkflowId(raw: string): WorkflowId | null {
  const key = raw.toLowerCase().replace(/\s+/g, '_')
  if (key in DEFAULT_MINUTES_PER_WORKFLOW) return key as WorkflowId
  if (key.includes('po') || key.includes('order')) return 'customer_po_entry'
  if (key.includes('invoice')) return 'vendor_invoice'
  if (key.includes('quote') || key.includes('rfq')) return 'quote_rfq'
  if (key.includes('dispatch') || key.includes('bol')) return 'dispatch_bol'
  if (key.includes('submittal') || key.includes('construction')) return 'construction_submittals'
  if (key.includes('credit')) return 'credit_application'
  return null
}