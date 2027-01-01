import {
  businessDaysBetween,
  VENDOR_DEMO_TODAY,
  isoDate,
  addDays,
} from "@/lib/vendor-demo/dates";
import { vendorById } from "@/lib/vendor-demo/vendors";
import type {
  BatchPoDraft,
  FollowUpDraft,
  SupplierReplyEmail,
  VendorDemoState,
  VendorOrder,
  ValidationChipLite,
} from "@/lib/vendor-demo/types";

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
Alex Mercer
Oakmere Industrial Supply`,
    bodyHtml: `<p>Hi Ray,</p>
<p>I'm following up on purchase order <mark>PO-45208</mark> sent <mark>Mon, Jan 4</mark> for powder coat on 120 utility cart frames. We need finished parts back by <mark>Fri, Jan 9</mark> to hold job <mark>UC-120</mark> (production starts <mark>Mon, Jan 11</mark>).</p>
<p>Could you confirm receipt and your promised ship date?</p>
<p>Thank you,<br/>Alex Mercer<br/>Oakmere Industrial Supply</p>`,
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
Tracking will be sent when the BOL posts.

Mara Whitlow
Whitlow Caster Works`,
    matchedPoNumber: poNumber,
    extracted: {
      promisedDispatchDate: "2027-01-12",
      promisedDeliveryDate: "2027-01-14",
      carrier: "Whitlow regular truck",
      tracking: null,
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

function baseOrders(): VendorOrder[] {
  const whitlow = vendorById("whitlow");
  const calder = vendorById("calder");
  const fennimore = vendorById("fennimore");
  const tolland = vendorById("tolland");

  return [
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
        needByDate: "2027-01-11",
        impactSummary: "120 carts · casters",
      },
      orderEmailSubject: "PO-45206 — caster release",
      orderEmailPreview: "Please confirm pricing and ship window for PO-45206…",
      confirmationSnippet:
        "Both casters are in stock and ship Tuesday, Jan 12…",
      reply: firmConfirmationReply("PO-45206"),
      followUpDraft: null,
      followedUpAt: null,
      assignedToEmail: "alex@oakmere.example",
      erpWriteStatus: "synced",
      erpConfirmedShipDate: "2027-01-12",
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
        needByDate: "2027-01-11",
        impactSummary: "Rivet nut kit",
      },
      orderEmailSubject: "PO-45203 — fastener kit UC-120",
      orderEmailPreview: "Nina — PO-45203 attached for rivet nuts…",
      confirmationSnippet: "Kit complete — ships Friday, Jan 8…",
      reply: {
        id: "reply-tolland",
        subject: "Re: PO-45203",
        from: "nina@tollandfastener.example",
        receivedAt: "2027-01-05T10:00:00-05:00",
        bodyText: "Kit complete — ships Friday, Jan 8 via UPS Ground.",
        matchedPoNumber: "PO-45203",
        extracted: {
          promisedDispatchDate: "2027-01-08",
          promisedDeliveryDate: "2027-01-09",
          carrier: "UPS Ground",
          tracking: null,
          quantityConfirmed: 600,
          quantityOrdered: 600,
          interpretation: "firm_confirmation",
        },
      },
      followUpDraft: null,
      followedUpAt: null,
      assignedToEmail: "alex@oakmere.example",
      erpWriteStatus: "synced",
      erpConfirmedShipDate: "2027-01-08",
      reviewIssues: [],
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
      statusSecondary: "1 day",
      quietDays: 1,
      job: {
        jobCode: "UC-120",
        jobLabel: "Cart frame tubing",
        needByDate: "2027-01-11",
        impactSummary: "48 sticks · 1.25×1.25 tube",
      },
      orderEmailSubject: "PO-45207 — tube for UC-120",
      orderEmailPreview: "Attached PO-45207 for cut tube…",
      confirmationSnippet: null,
      reply: vagueAckReply("PO-45207"),
      followUpDraft: null,
      followedUpAt: null,
      assignedToEmail: "alex@oakmere.example",
      erpWriteStatus: "idle",
      erpConfirmedShipDate: null,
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
        needByDate: "2027-01-11",
        impactSummary: "Holds up 120 utility carts",
      },
      orderEmailSubject: "PO-45208 — powder coat lot",
      orderEmailPreview: "Ray — attached PO-45208 for 120 cart frames…",
      confirmationSnippet: null,
      reply: null,
      followUpDraft: followUpForFennimore(),
      followedUpAt: null,
      assignedToEmail: "alex@oakmere.example",
      erpWriteStatus: "idle",
      erpConfirmedShipDate: null,
      reviewIssues: [],
    },
  ];
}

export function computeSummary(orders: VendorOrder[]) {
  let confirmed = 0;
  let waiting = 0;
  let quiet = 0;
  let overdue = 0;
  for (const o of orders) {
    if (o.status === "confirmed" || o.status === "followed_up") confirmed += 1;
    if (o.status === "waiting") waiting += 1;
    if (o.status === "quiet") {
      quiet += 1;
      overdue += 1;
    }
    if (o.status === "needs_review") overdue += 1;
  }
  return { confirmed, waiting, quiet, overdue };
}

export function sortOrders(orders: VendorOrder[]): VendorOrder[] {
  const rank = (o: VendorOrder) => {
    if (o.status === "quiet" || o.status === "needs_review") return 0;
    if (o.status === "waiting") return 1;
    return 2;
  };
  return [...orders].sort((a, b) => rank(a) - rank(b));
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

export function sampleBatchQueue(): BatchPoDraft[] {
  const needBy = isoDate(addDays(VENDOR_DEMO_TODAY, 8));
  return [
    {
      id: "b1",
      vendorId: "tolland",
      vendorName: "Tolland Fastener Supply",
      poNumber: "PO-45221",
      lineSummary: "1,000 × M8 flange bolts",
      needByDate: needBy,
      attachmentOk: true,
      checksPass: true,
    },
    {
      id: "b2",
      vendorId: "calder",
      vendorName: "Calder Mill Tube Co.",
      poNumber: "PO-45222",
      lineSummary: "32 sticks 2×2 tube",
      needByDate: needBy,
      attachmentOk: true,
      checksPass: true,
    },
    {
      id: "b3",
      vendorId: "whitlow",
      vendorName: "Whitlow Caster Works",
      poNumber: "PO-45223",
      lineSummary: "96 caster sets",
      needByDate: needBy,
      attachmentOk: true,
      checksPass: true,
    },
    {
      id: "b4",
      vendorId: "fennimore",
      vendorName: "Fennimore Finishing",
      poNumber: "PO-45224",
      lineSummary: "Paint spec mismatch",
      needByDate: needBy,
      attachmentOk: false,
      exceptionReason: "Attachment shows Calder letterhead, not Fennimore.",
      checksPass: false,
    },
    {
      id: "b5",
      vendorId: "tolland",
      vendorName: "Tolland Fastener Supply",
      poNumber: "PO-45225",
      lineSummary: "600 rivet nuts",
      needByDate: needBy,
      attachmentOk: true,
      checksPass: true,
    },
  ];
}