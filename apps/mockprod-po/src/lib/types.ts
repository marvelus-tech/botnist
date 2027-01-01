export type PoStatus =
  | "reading"
  | "needs_review"
  | "approving"
  | "writing"
  | "done"
  | "failed";

export interface PartAlternative {
  part_number: string;
  label?: string;
}

export interface PoLine {
  part_number: string;
  description?: string;
  quantity: number;
  unit?: string;
  unit_price: number;
  line_total: number;
  /** Demo / extraction: model confidence 0–1 for this line */
  read_confidence?: number;
  part_alternatives?: PartAlternative[];
  source_text?: string;
  buyer_item_number?: string;
  /** Literal OCR on the customer PDF (source panel only) */
  source_part_number?: string;
  source_unit_price?: number;
  /** Shown on the form after operator corrects a fuzzy read */
  source_correction_label?: string;
  corrected_from_source?: string;
}

export interface PoDemoMeta {
  scenario?: string;
  sampleId?: string;
  sourceFormat?:
    | "clean-pdf"
    | "scan-pdf"
    | "email-body"
    | "modern-pdf"
    | "serif-pdf"
    | "legacy-text";
  simulateErpFail?: boolean;
  erpFailConsumed?: boolean;
  /** PO prints a total that does not match line rollup until operator fixes */
  declaredTotalMismatch?: boolean;
  showcase?: boolean;
  /** Logged when operator overrides duplicate PO block */
  duplicateOverrideReason?: string;
}

export interface ExtractedPo {
  po_number: string;
  po_date: string;
  customer_name: string;
  buyer_name: string;
  buyer_email: string;
  bill_to: string;
  ship_to: string;
  lines: PoLine[];
  subtotal: number;
  tax: number;
  freight: number;
  total: number;
  requested_ship_date: string;
  tax_rate?: number;
  tax_label?: string;
  payment_terms?: string;
  ship_via?: string;
  po_note?: string;
  _demo?: PoDemoMeta;
}

export type ChipStatus = "pass" | "warn" | "fail" | "pending";

export interface ValidationChip {
  id: string;
  label: string;
  status: ChipStatus;
  detail?: string;
}

export interface PurchaseOrderRow {
  id: string;
  org_id: string;
  status: PoStatus;
  pdf_storage_path: string | null;
  po_number: string | null;
  po_date: string | null;
  customer_id: string | null;
  buyer_name: string | null;
  buyer_email: string | null;
  bill_to: string | null;
  ship_to: string | null;
  requested_ship_date: string | null;
  subtotal: number | null;
  tax: number | null;
  freight: number | null;
  total: number | null;
  extracted_json: ExtractedPo | null;
  approved_json: ExtractedPo | null;
  validation_json: ValidationChip[] | null;
  email_draft: string | null;
  ai_read_ms: number | null;
  token_input: number | null;
  token_output: number | null;
  folder_storage_path: string | null;
  uploaded_at: string;
  approved_at: string | null;
  completed_at: string | null;
}

export const DEMO_ORG_ID =
  process.env.MOCKPROD_DEMO_ORG_ID ??
  "11111111-1111-4111-8111-111111111111";