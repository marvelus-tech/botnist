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

export interface ExtractedReplyFields {
  promisedDispatchDate: string | null;
  promisedDeliveryDate: string | null;
  carrier: string | null;
  tracking: string | null;
  quantityConfirmed: number | null;
  quantityOrdered: number;
  interpretation: "firm_confirmation" | "acknowledgement_only" | "date_change" | "partial_qty";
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
  reply: SupplierReplyEmail | null;
  followUpDraft: FollowUpDraft | null;
  followedUpAt: string | null;
  assignedToEmail: string;
  erpWriteStatus: "idle" | "synced" | "failed";
  erpConfirmedShipDate: string | null;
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
  summary: { confirmed: number; waiting: number; quiet: number; overdue: number };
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
  attachmentOk: boolean;
  exceptionReason?: string;
  checksPass: boolean;
}