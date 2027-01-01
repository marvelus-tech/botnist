export type VendorOrderRowStatus =
  | "confirmed"
  | "waiting"
  | "quiet"
  | "followed_up"
  | "needs_review"
  | "bounced";

export type InboxConnectionState = "connected" | "failed";

export interface VendorProfile {
  id: string;
  name: string;
  category: string;
  tagline: string;
  address: string;
  contactName: string;
  contactEmail: string;
  quietThresholdBusinessDays: number;
  folderPath: string;
}

export interface CustomerJobLink {
  jobCode: string;
  jobLabel: string;
  needByDate: string;
  impactSummary: string;
}

export interface PoLineItem {
  sku: string;
  description: string;
  qty: number;
  unitPrice: number;
}

export interface OutboundSupplierPo {
  lines: PoLineItem[];
  needByDate: string;
  subtotal: number;
}

export interface OrderEmailDraft {
  subject: string;
  toEmail: string;
  bodyPreview: string;
  attachmentName: string;
}

export interface VendorTimelineEvent {
  id: string;
  at: string;
  kind:
    | "po_created"
    | "order_sent"
    | "reply_received"
    | "follow_up_drafted"
    | "follow_up_sent"
    | "erp_write";
  title: string;
  detail?: string;
}

export interface ExtractedReplyFields {
  promisedDispatchDate: string | null;
  promisedDeliveryDate: string | null;
  carrier: string | null;
  tracking: string | null;
  quantityConfirmed: number | null;
  quantityOrdered: number;
  interpretation:
    | "firm_confirmation"
    | "acknowledgement_only"
    | "date_change"
    | "partial_qty";
}

export interface SupplierReplyEmail {
  id: string;
  subject: string;
  from: string;
  receivedAt: string;
  bodyText: string;
  matchedPoNumber: string;
  extracted: ExtractedReplyFields;
  rawAmbiguous?: boolean;
}

export interface VendorOrder {
  id: string;
  vendorId: string;
  poNumber: string;
  category: string;
  sentDate: string;
  status: VendorOrderRowStatus;
  statusTile: "check" | "clock" | "alert";
  middleText: string;
  statusPrimary: string;
  statusSecondary: string;
  quietDays?: number;
  job: CustomerJobLink;
  orderEmailSubject: string;
  orderEmailPreview: string;
  confirmationSnippet: string | null;
  outboundPo: OutboundSupplierPo;
  orderEmail: OrderEmailDraft;
  timeline: VendorTimelineEvent[];
  reply: SupplierReplyEmail | null;
  followUpDraft: FollowUpDraft | null;
  followedUpAt: string | null;
  draftCancelledNotice: string | null;
  assignedToName: string;
  assignedToEmail: string;
  /** True after operator reassigned this PO from Alex to Dana. */
  reassignedToDana: boolean;
  erpWriteStatus: "idle" | "pending" | "synced" | "failed";
  erpConfirmedShipDate: string | null;
  erpLastWriteAt: string | null;
  erpWriteDetail: string | null;
  reviewIssues: VendorReviewIssue[];
}

export interface FollowUpDraft {
  toName: string;
  toEmail: string;
  company: string;
  subject: string;
  bodyHtml: string;
  bodyPlain: string;
  aiReadMs: number;
  checks: ValidationChipLite[];
}

export interface ValidationChipLite {
  id: string;
  label: string;
  status: "pass" | "warn" | "fail";
  detail?: string;
}

export type VendorReviewIssue =
  | "wrong_po_match"
  | "date_past_job"
  | "partial_quantity"
  | "bounced_email"
  | "erp_timeout";

export interface VendorDemoState {
  demoToday: string;
  inboxCheckedAt: string;
  inboxConnection: InboxConnectionState;
  orders: VendorOrder[];
  selectedOrderId: string | null;
  summary: {
    confirmed: number;
    waiting: number;
    needsReview: number;
    quiet: number;
    overdue: number;
  };
  batchQueue: BatchPoDraft[] | null;
  undoFollowUpUntil: string | null;
}

export interface BatchPoDraft {
  id: string;
  vendorId: string;
  vendorName: string;
  poNumber: string;
  lineSummary: string;
  needByDate: string;
  lines: PoLineItem[];
  emailSubject: string;
  emailBody: string;
  attachmentOk: boolean;
  exceptionReason?: string;
  checksPass: boolean;
  approved?: boolean;
}