export type CheckStatus = "pass" | "fail" | "warn";

export interface ValidationChipLite {
  id: string;
  label: string;
  status: CheckStatus;
  detail?: string;
  sourceDoc?: "sales_order" | "packing_list" | "delivery_req";
}

export type ShipmentCardPill = "to_approve" | "ready" | "no_weight" | "quotes_in" | "booked";

export type ShipmentPhase =
  | "quote_drafts"
  | "quotes_sent"
  | "comparing"
  | "booking_pending"
  | "booked";

export type CarrierSendStatus = "draft" | "sent" | "waiting" | "replied" | "declined" | "quiet";

export interface CarrierQuoteReply {
  rateUsd: number | null;
  transitDays: number | null;
  pickupDate: string | null;
  accessorials: string[];
  quoteText?: string;
  missingTransit?: boolean;
  pickupChangedTo?: string;
  declinedReason?: string;
}

export interface CarrierDraft {
  carrierId: string;
  contactName: string;
  carrierName: string;
  subject: string;
  bodyHtml: string;
  chips: ValidationChipLite[];
  sendStatus: CarrierSendStatus;
  reply: CarrierQuoteReply | null;
  clarifyingDraftApproved?: boolean;
}

export interface ShipmentSourceDocs {
  salesOrder: { title: string; body: string };
  packingList: { title: string; body: string };
  deliveryReq: {
    title: string;
    body: string;
    receivingContactName?: string;
  };
}

export interface Shipment {
  id: string;
  customerName: string;
  whatWhere: string;
  soNumber: string;
  cardPill: ShipmentCardPill;
  phase: ShipmentPhase;
  palletsLabel: string;
  weightLb: number | null;
  shipToLine: string;
  leavesLabel: string;
  readyDate: string;
  needByDate: string;
  addressIssue: null | "residential" | "bad_zip";
  quoteRequestedOnDemoDay: boolean;
  carrierDrafts: CarrierDraft[];
  selectedBookingCarrierId: string | null;
  bookingConfirmationApproved: boolean;
  customerNoticeApproved: boolean;
  erpWriteStatus: "idle" | "pending" | "success" | "timeout";
  erpWriteDetail: string | null;
  erpLastWriteAt: string | null;
  erpSimulateTimeout?: boolean;
  docs: ShipmentSourceDocs;
}

export interface OutboxEmail {
  id: string;
  shipmentId: string;
  to: string;
  subject: string;
  approvedBy: string;
  bodyPlain: string;
  bodyHtml?: string;
  approvedAtIso: string;
}

export interface ToneEmailSample {
  id: string;
  from: string;
  subject: string;
  excerpt: string;
}

export interface ShippingBanner {
  tone: "error" | "warn" | "info";
  title: string;
  detail: string;
}

export interface ShippingDemoState {
  selectedShipmentId: string;
  shipments: Shipment[];
  outbox: OutboxEmail[];
  toneSamples: ToneEmailSample[];
  banner: ShippingBanner | null;
  showPackingListForShipmentId: string | null;
}