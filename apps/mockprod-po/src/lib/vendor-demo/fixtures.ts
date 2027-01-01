import {
  businessDaysBetween,
  VENDOR_DEMO_TODAY,
  isoDate,
  addDays,
} from "@/lib/vendor-demo/dates";
import { vendorHighlightHtml } from "@/lib/vendor-demo/highlight";
import { buildOutboundPo } from "@/lib/vendor-demo/outbound-po";
import { buildOrderTimeline } from "@/lib/vendor-demo/timeline";
import { sampleBatchQueue } from "@/lib/vendor-demo/batch-queue";
import { OAKMERE_COLLEAGUE } from "@/lib/vendor-demo/operators";
import { vendorById } from "@/lib/vendor-demo/vendors";
import type {
  BatchPoDraft,
  FollowUpDraft,
  SupplierReplyEmail,
  VendorDemoState,
  VendorOrder,
  ValidationChipLite,
} from "@/lib/vendor-demo/types";

export { sampleBatchQueue };

function followUpChecks(): ValidationChipLite[] {
  return [
    {
      id: "PO",
      label: "PO number",
      status: "pass",
      detail: "PO-45208 matches the open order.",
    },
    {
      id: "SENT",
      label: "Sent date",
      status: "pass",
      detail: "Mon, Jan 4 — matches ERP.",
    },
    {
      id: "NEEDBY",
      label: "Need-by date",
      status: "pass",
      detail: "Job need-by Mon, Jan 11.",
    },
  ];
}

export function followUpForFennimore(): FollowUpDraft {
  return {
    toName: "Ray Fennimore",
    toEmail: "orders@fennimorefinish.example",
    company: "Fennimore Finishing",
    subject: "Following up: PO-45208",
    aiReadMs: 3600,
    checks: followUpChecks(),
    bodyPlain: `Hi Ray,

I'm following up on purchase order PO-45208 sent Mon, Jan 4 for powder coat on 120 utility cart frames. We need finished parts back by Fri, Jan 9 to hold job UC-120 (production starts Mon, Jan 11).

Could you confirm receipt and your promised ship date?

Thank you,
Dana Reeves
Oakmere Industrial`,
    bodyHtml: `<p>Hi Ray,</p>
<p>I'm following up on purchase order ${vendorHighlightHtml("PO-45208")} sent ${vendorHighlightHtml("Mon, Jan 4")} for powder coat on 120 utility cart frames. We need finished parts back by ${vendorHighlightHtml("Fri, Jan 9")} to hold job ${vendorHighlightHtml("UC-120")} (production starts ${vendorHighlightHtml("Mon, Jan 11")}).</p>
<p>Could you confirm receipt and your promised ship date?</p>
<p>Thank you,<br/>Dana Reeves<br/>Oakmere Industrial</p>`,
  };
}

export function firmConfirmationReply(poNumber: string): SupplierReplyEmail {
  return {
    id: "reply-firm",
    subject: `Re: ${poNumber} caster order`,
    from: "mara@whitlowcaster.example",
    receivedAt: "2027-01-06T09:14:00-05:00",
    bodyText: `Alex —

Both casters are in stock and ship Tuesday, Jan 12 on our regular truck.
BOL PRO987654321 — tracking posts when the driver scans.

Mara Whitlow
Whitlow Caster Works`,
    matchedPoNumber: poNumber,
    extracted: {
      promisedDispatchDate: "2027-01-12",
      promisedDeliveryDate: "2027-01-14",
      carrier: "Whitlow regular truck",
      tracking: "PRO987654321",
      quantityConfirmed: 240,
      quantityOrdered: 240,
      interpretation: "firm_confirmation",
    },
  };
}

export function vagueAckReply(poNumber: string): SupplierReplyEmail {
  return {
    id: "reply-vague",
    subject: `Re: ${poNumber}`,
    from: "evan@caldermill.example",
    receivedAt: "2027-01-06T15:02:00-05:00",
    bodyText: `Got it — will advise once scheduling runs tomorrow.

— Evan`,
    matchedPoNumber: poNumber,
    extracted: {
      promisedDispatchDate: null,
      promisedDeliveryDate: null,
      carrier: null,
      tracking: null,
      quantityConfirmed: null,
      quantityOrdered: 48,
      interpretation: "acknowledgement_only",
    },
    rawAmbiguous: true,
  };
}

export function brackwellPartialReply(poNumber: string): SupplierReplyEmail {
  return {
    id: "reply-partial-brackwell",
    subject: `Re: ${poNumber} — staggered release`,
    from: "marta@brackwellsteel.example",
    receivedAt: "2027-01-06T08:22:00-05:00",
    bodyText: `Dana — Marta Kowal at Brackwell Steel Service. We can do 400 of 500 this week on the first release; balance ships Monday, Jan 19.`,
    matchedPoNumber: poNumber,
    extracted: {
      promisedDispatchDate: "2027-01-09",
      promisedDeliveryDate: "2027-01-19",
      carrier: "UPS Ground",
      tracking: null,
      quantityConfirmed: 400,
      quantityOrdered: 500,
      interpretation: "partial_qty",
    },
  };
}

export function dateChangeReply(poNumber: string): SupplierReplyEmail {
  return {
    id: "reply-slip",
    subject: `Re: ${poNumber} tube`,
    from: "evan@caldermill.example",
    receivedAt: "2027-01-05T11:30:00-05:00",
    bodyText: `We can ship 48 sticks but not until Jan 15 due to mill delay. Let us know.

Evan`,
    matchedPoNumber: poNumber,
    extracted: {
      promisedDispatchDate: "2027-01-15",
      promisedDeliveryDate: "2027-01-17",
      carrier: "Common carrier",
      tracking: null,
      quantityConfirmed: 48,
      quantityOrdered: 48,
      interpretation: "date_change",
    },
  };
}

export function partialQtyReply(poNumber: string): SupplierReplyEmail {
  return {
    id: "reply-partial",
    subject: `Re: ${poNumber}`,
    from: "nina@tollandfastener.example",
    receivedAt: "2027-01-06T08:00:00-05:00",
    bodyText: `We can ship 800 of 1,000 bolts this week; balance next week.`,
    matchedPoNumber: poNumber,
    extracted: {
      promisedDispatchDate: "2027-01-09",
      promisedDeliveryDate: "2027-01-10",
      carrier: "UPS Ground",
      tracking: null,
      quantityConfirmed: 800,
      quantityOrdered: 1000,
      interpretation: "partial_qty",
    },
  };
}

function withTimeline(order: VendorOrder): VendorOrder {
  return { ...order, timeline: buildOrderTimeline(order) };
}

function baseOrders(): VendorOrder[] {
  const whitlow = vendorById("whitlow");
  const calder = vendorById("calder");
  const fennimore = vendorById("fennimore");
  const tolland = vendorById("tolland");
  const needBy = "2027-01-11";
  const erpWriteAt = "2027-01-06T10:05:00-05:00";

  const orders: VendorOrder[] = [
    {
      id: "vo-whitlow-45206",
      vendorId: whitlow.id,
      poNumber: "PO-45206",
      category: whitlow.category,
      sentDate: "2027-01-04",
      status: "confirmed",
      statusTile: "check",
      middleText:
        "Both casters are in stock and ship Tuesday, Jan 12 on our regular truck.",
      statusPrimary: "Confirmed",
      statusSecondary: "Ships Tue, Jan 12",
      job: {
        jobCode: "UC-120",
        jobLabel: "Utility cart build A",
        needByDate: needBy,
        impactSummary: "120 carts · casters",
      },
      orderEmailSubject: "PO-45206 — caster release",
      orderEmailPreview: "Please confirm pricing and ship window for PO-45206…",
      confirmationSnippet:
        "Both casters are in stock and ship Tuesday, Jan 12…",
      outboundPo: buildOutboundPo(
        [{ sku: "CSTR-6", description: "6 in poly swivel caster", qty: 240, unitPrice: 18.9 }],
        needBy,
      ),
      orderEmail: {
        subject: "PO-45206 — caster release",
        toEmail: whitlow.contactEmail,
        bodyPreview:
          "Mara — PO-45206 attached for the UC-120 caster release. Need-by Jan 11.",
        attachmentName: "Oakmere-PO-45206-Whitlow.pdf",
      },
      timeline: [],
      reply: firmConfirmationReply("PO-45206"),
      followUpDraft: null,
      followedUpAt: null,
      draftCancelledNotice: null,
      assignedToName: OAKMERE_COLLEAGUE.name,
      assignedToEmail: OAKMERE_COLLEAGUE.email,
      reassignedToDana: false,
      erpWriteStatus: "synced",
      erpConfirmedShipDate: "2027-01-12",
      erpLastWriteAt: erpWriteAt,
      erpWriteDetail: null,
      reviewIssues: [],
    },
    {
      id: "vo-tolland-45203",
      vendorId: tolland.id,
      poNumber: "PO-45203",
      category: tolland.category,
      sentDate: "2027-01-02",
      status: "confirmed",
      statusTile: "check",
      middleText: "Kit complete — ships Friday, Jan 8 via UPS Ground.",
      statusPrimary: "Confirmed",
      statusSecondary: "Ships Fri, Jan 8",
      job: {
        jobCode: "UC-120",
        jobLabel: "Cart hardware kit",
        needByDate: needBy,
        impactSummary: "Rivet nut kit",
      },
      orderEmailSubject: "PO-45203 — fastener kit UC-120",
      orderEmailPreview: "Nina — PO-45203 attached for rivet nuts…",
      confirmationSnippet: "Kit complete — ships Friday, Jan 8…",
      outboundPo: buildOutboundPo(
        [{ sku: "RN-M8", description: "M8 rivet nut kit", qty: 600, unitPrice: 0.42 }],
        needBy,
      ),
      orderEmail: {
        subject: "PO-45203 — fastener kit UC-120",
        toEmail: tolland.contactEmail,
        bodyPreview: "Nina — attached PO-45203 for UC-120 rivet nut kit.",
        attachmentName: "Oakmere-PO-45203-Tolland.pdf",
      },
      timeline: [],
      reply: {
        id: "reply-tolland-firm",
        subject: "Re: PO-45203",
        from: "nina@tollandfastener.example",
        receivedAt: "2027-01-05T10:00:00-05:00",
        bodyText: "Kit complete — ships Friday, Jan 8 via UPS Ground.",
        matchedPoNumber: "PO-45203",
        extracted: {
          promisedDispatchDate: "2027-01-08",
          promisedDeliveryDate: "2027-01-09",
          carrier: "UPS Ground",
          tracking: "1Z999AA10123456784",
          quantityConfirmed: 600,
          quantityOrdered: 600,
          interpretation: "firm_confirmation",
        },
      },
      followUpDraft: null,
      followedUpAt: null,
      draftCancelledNotice: null,
      assignedToName: OAKMERE_COLLEAGUE.name,
      assignedToEmail: OAKMERE_COLLEAGUE.email,
      reassignedToDana: false,
      erpWriteStatus: "synced",
      erpConfirmedShipDate: "2027-01-08",
      erpLastWriteAt: "2027-01-05T10:12:00-05:00",
      erpWriteDetail: null,
      reviewIssues: [],
    },
    {
      id: "vo-brackwell-45209",
      vendorId: vendorById("brackwell").id,
      poNumber: "PO-45209",
      category: vendorById("brackwell").category,
      sentDate: "2027-01-05",
      status: "needs_review",
      statusTile: "alert",
      middleText: "Can do 400 of 500; balance ships Mon, Jan 19.",
      statusPrimary: "Review",
      statusSecondary: "Partial qty",
      quietDays: businessDaysBetween("2027-01-05"),
      job: {
        jobCode: "UC-120",
        jobLabel: "Cart deck plates",
        needByDate: needBy,
        impactSummary: "500 × 14ga deck blanks",
      },
      orderEmailSubject: "PO-45209 — deck plates UC-120",
      orderEmailPreview: "PO-45209 attached for 500 deck blanks…",
      confirmationSnippet: null,
      outboundPo: buildOutboundPo(
        [{ sku: "PLT-14GA", description: "14ga deck blank 24×36", qty: 500, unitPrice: 18.4 }],
        needBy,
      ),
      orderEmail: {
        subject: "PO-45209 — deck plates UC-120",
        toEmail: vendorById("brackwell").contactEmail,
        bodyPreview: "Marta — PO-45209 attached. Need full qty by Jan 11 if possible.",
        attachmentName: "Oakmere-PO-45209-Brackwell.pdf",
      },
      timeline: [],
      reply: brackwellPartialReply("PO-45209"),
      followUpDraft: null,
      followedUpAt: null,
      draftCancelledNotice: null,
      assignedToName: OAKMERE_COLLEAGUE.name,
      assignedToEmail: OAKMERE_COLLEAGUE.email,
      reassignedToDana: false,
      erpWriteStatus: "idle",
      erpConfirmedShipDate: null,
      erpLastWriteAt: null,
      erpWriteDetail: null,
      reviewIssues: ["partial_quantity"],
    },
    {
      id: "vo-calder-45207",
      vendorId: calder.id,
      poNumber: "PO-45207",
      category: calder.category,
      sentDate: "2027-01-06",
      status: "waiting",
      statusTile: "clock",
      middleText: vagueAckReply("PO-45207").bodyText.split("\n")[0]!,
      statusPrimary: "Waiting",
      statusSecondary: "Acknowledged, no date",
      quietDays: 1,
      job: {
        jobCode: "UC-120",
        jobLabel: "Cart frame tubing",
        needByDate: needBy,
        impactSummary: "48 sticks · 1.25×1.25 tube",
      },
      orderEmailSubject: "PO-45207 — tube for UC-120",
      orderEmailPreview: "Attached PO-45207 for cut tube…",
      confirmationSnippet: null,
      outboundPo: buildOutboundPo(
        [{ sku: "TUBE-125", description: "1.25×1.25 tube 24 ft", qty: 48, unitPrice: 38.2 }],
        needBy,
      ),
      orderEmail: {
        subject: "PO-45207 — tube for UC-120",
        toEmail: calder.contactEmail,
        bodyPreview: "Evan — PO-45207 attached for UC-120 frame tubing.",
        attachmentName: "Oakmere-PO-45207-Calder.pdf",
      },
      timeline: [],
      reply: vagueAckReply("PO-45207"),
      followUpDraft: null,
      followedUpAt: null,
      draftCancelledNotice: null,
      assignedToName: OAKMERE_COLLEAGUE.name,
      assignedToEmail: OAKMERE_COLLEAGUE.email,
      reassignedToDana: false,
      erpWriteStatus: "idle",
      erpConfirmedShipDate: null,
      erpLastWriteAt: null,
      erpWriteDetail: null,
      reviewIssues: [],
    },
    {
      id: "vo-fennimore-45208",
      vendorId: fennimore.id,
      poNumber: "PO-45208",
      category: fennimore.category,
      sentDate: "2027-01-04",
      status: "quiet",
      statusTile: "alert",
      middleText:
        "Holds up 120 utility carts. Production starts Mon, Jan 11.",
      statusPrimary: "Quiet 3 days",
      statusSecondary: "No answer",
      quietDays: businessDaysBetween("2027-01-04"),
      job: {
        jobCode: "UC-120",
        jobLabel: "Powder coat frames",
        needByDate: needBy,
        impactSummary: "Holds up 120 utility carts",
      },
      orderEmailSubject: "PO-45208 — powder coat lot",
      orderEmailPreview: "Ray — attached PO-45208 for 120 cart frames…",
      confirmationSnippet: null,
      outboundPo: buildOutboundPo(
        [{ sku: "PC-FRM", description: "Powder coat cart frame", qty: 120, unitPrice: 22.5 }],
        "2027-01-09",
      ),
      orderEmail: {
        subject: "PO-45208 — powder coat lot",
        toEmail: fennimore.contactEmail,
        bodyPreview: "Ray — PO-45208 attached for 120 frames. Need back by Jan 9.",
        attachmentName: "Oakmere-PO-45208-Fennimore.pdf",
      },
      timeline: [],
      reply: null,
      followUpDraft: followUpForFennimore(),
      followedUpAt: null,
      draftCancelledNotice: null,
      assignedToName: OAKMERE_COLLEAGUE.name,
      assignedToEmail: OAKMERE_COLLEAGUE.email,
      reassignedToDana: false,
      erpWriteStatus: "idle",
      erpConfirmedShipDate: null,
      erpLastWriteAt: null,
      erpWriteDetail: null,
      reviewIssues: [],
    },
  ];

  return orders.map(withTimeline);
}

export function computeSummary(orders: VendorOrder[]) {
  let confirmed = 0;
  let waiting = 0;
  let needsReview = 0;
  let quiet = 0;
  let overdue = 0;
  for (const o of orders) {
    if (o.status === "confirmed" || o.status === "followed_up") confirmed += 1;
    if (o.status === "waiting") waiting += 1;
    if (o.status === "needs_review") needsReview += 1;
    if (o.status === "quiet") {
      quiet += 1;
      overdue += 1;
    }
    if (o.status === "needs_review" || o.status === "bounced") overdue += 1;
  }
  return { confirmed, waiting, needsReview, quiet, overdue };
}

export function sortOrders(orders: VendorOrder[]): VendorOrder[] {
  const rank = (o: VendorOrder) => {
    if (o.status === "quiet" || o.status === "needs_review" || o.status === "bounced")
      return 0;
    if (o.status === "waiting") return 1;
    return 2;
  };
  return [...orders].sort((a, b) => {
    const d = rank(a) - rank(b);
    if (d !== 0) return d;
    return a.poNumber.localeCompare(b.poNumber);
  });
}

export function buildInitialVendorDemoState(
  overrides: Partial<VendorDemoState> = {},
): VendorDemoState {
  const orders = sortOrders(baseOrders());
  const checked = new Date(VENDOR_DEMO_TODAY);
  checked.setMinutes(checked.getMinutes() - 2);
  return {
    demoToday: isoDate(VENDOR_DEMO_TODAY),
    inboxCheckedAt: checked.toISOString(),
    inboxConnection: "connected",
    orders,
    selectedOrderId: orders.find((o) => o.status === "quiet")?.id ?? orders[0]?.id ?? null,
    summary: computeSummary(orders),
    batchQueue: null,
    undoFollowUpUntil: null,
    ...overrides,
  };
}