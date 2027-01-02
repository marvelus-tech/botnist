import { SHIPPING_CARRIERS } from "@/lib/shipping-demo/carriers";
import { allDraftChipsPass, quotesBlocked } from "@/lib/shipping-demo/checks";
import {
  buildBookingConfirmationEmail,
  buildCustomerShipNoticeEmail,
  buildReplyQuoteText,
} from "@/lib/shipping-demo/email-bodies";
import { updateShipment } from "@/lib/shipping-demo/fixtures";
import { formatDemoDate, SHIPPING_DEMO_ERP_WRITE_AT } from "@/lib/shipping-demo/dates";
import { OAKMERE_OPERATOR } from "@/lib/vendor-demo/operators";
import type { CarrierQuoteReply, OutboxEmail, ShippingDemoState } from "@/lib/shipping-demo/types";

export function selectShipment(state: ShippingDemoState, id: string): ShippingDemoState {
  return { ...state, selectedShipmentId: id, banner: null, showPackingListForShipmentId: null };
}

export function openPackingList(state: ShippingDemoState, shipmentId: string): ShippingDemoState {
  return { ...state, showPackingListForShipmentId: shipmentId };
}

export function closePackingList(state: ShippingDemoState): ShippingDemoState {
  return { ...state, showPackingListForShipmentId: null };
}

export function applyWeightFromPackingList(
  state: ShippingDemoState,
  shipmentId: string,
): ShippingDemoState {
  const ship = state.shipments.find((s) => s.id === shipmentId);
  if (!ship || ship.weightLb != null) return state;
  let next = updateShipment(state, shipmentId, {
    weightLb: 2875,
    cardPill: "to_approve",
  });
  next = { ...next, showPackingListForShipmentId: null };
  return next;
}

export function setManualWeight(
  state: ShippingDemoState,
  shipmentId: string,
  lb: number,
): ShippingDemoState {
  if (!Number.isFinite(lb) || lb <= 0) return state;
  return updateShipment(state, shipmentId, {
    weightLb: Math.round(lb),
    cardPill: "to_approve",
  });
}

function carrierEmail(carrierId: string): string {
  return SHIPPING_CARRIERS.find((c) => c.id === carrierId)?.email ?? "quotes@carrier.example";
}

function pushOutbox(
  state: ShippingDemoState,
  rows: Omit<OutboxEmail, "id" | "approvedAtIso">[],
): ShippingDemoState {
  const at = SHIPPING_DEMO_ERP_WRITE_AT;
  const added: OutboxEmail[] = rows.map((r, i) => ({
    ...r,
    id: `ob-${state.outbox.length + i + 1}`,
    approvedAtIso: at,
  }));
  return { ...state, outbox: [...state.outbox, ...added] };
}

const DEFAULT_REPLIES: Record<string, CarrierQuoteReply> = {
  redvane: {
    rateUsd: 184200,
    transitDays: 3,
    pickupDate: "2027-01-11",
    accessorials: ["liftgate"],
  },
  lakeshore: {
    rateUsd: 169800,
    transitDays: 6,
    pickupDate: "2027-01-11",
    accessorials: [],
  },
  prairie: {
    rateUsd: 192400,
    transitDays: 2,
    pickupDate: "2027-01-11",
    accessorials: ["residential"],
  },
  highcairn: {
    rateUsd: null,
    transitDays: null,
    pickupDate: null,
    accessorials: [],
    declinedReason: "Lane capacity full through Jan 18.",
  },
};

export function approveAndSendQuotes(state: ShippingDemoState, shipmentId: string): ShippingDemoState {
  const ship = state.shipments.find((s) => s.id === shipmentId);
  if (!ship || quotesBlocked(ship)) return state;
  if (ship.quoteRequestedOnDemoDay) {
    return {
      ...state,
      banner: {
        tone: "warn",
        title: "Already requested today",
        detail: `${ship.soNumber} carrier quotes were approved earlier on ${ship.leavesLabel.split("·")[0]?.trim() ?? "this demo day"}. Reset the demo to send again.`,
      },
    };
  }

  const outboxRows = ship.carrierDrafts.map((d) => ({
    shipmentId,
    to: `${d.contactName} <${carrierEmail(d.carrierId)}>`,
    subject: d.subject,
    approvedBy: OAKMERE_OPERATOR.name,
    bodyPlain: d.bodyHtml.replace(/<[^>]+>/g, " "),
    bodyHtml: d.bodyHtml,
  }));

  let next = pushOutbox(state, outboxRows);
  next = updateShipment(next, shipmentId, {
    phase: "quotes_sent",
    cardPill: "quotes_in",
    quoteRequestedOnDemoDay: true,
    carrierDrafts: ship.carrierDrafts.map((d) => ({
      ...d,
      sendStatus: "sent",
    })),
  });

  return simulateQuoteReplies(next, shipmentId);
}

export function simulateQuoteReplies(state: ShippingDemoState, shipmentId: string): ShippingDemoState {
  const ship = state.shipments.find((s) => s.id === shipmentId);
  if (!ship) return state;

  const withReplies = ship.carrierDrafts.map((d) => {
    if (d.sendStatus === "draft") return d;
    const template = DEFAULT_REPLIES[d.carrierId];
    if (!template) return { ...d, sendStatus: "waiting" as const };
    if (template.declinedReason) {
      const reply = {
        ...template,
        quoteText: buildReplyQuoteText(d.carrierId, d.contactName, template),
      };
      return { ...d, sendStatus: "declined" as const, reply };
    }
    let reply = {
      ...template,
      quoteText: buildReplyQuoteText(d.carrierId, d.contactName, template),
    };
    if (state.banner?.title === "Missing transit time") {
      if (d.carrierId === "lakeshore") {
        reply = { ...reply, transitDays: null, missingTransit: true };
      }
    }
    if (state.selectedShipmentId === shipmentId && ship.addressIssue === "residential") {
      /* no-op */
    }
    return { ...d, sendStatus: "replied" as const, reply };
  });

  const scenarioPickupChange = ship.carrierDrafts.some((d) => d.reply?.pickupChangedTo);

  const hasQuotes = withReplies.some(
    (d) => d.sendStatus === "replied" || d.sendStatus === "declined",
  );
  const phase = hasQuotes ? ("comparing" as const) : ("quotes_sent" as const);

  return updateShipment(state, shipmentId, {
    phase,
    carrierDrafts: withReplies,
  });
}

export function advanceToQuotes(state: ShippingDemoState, shipmentId: string): ShippingDemoState {
  const ship = state.shipments.find((s) => s.id === shipmentId);
  if (!ship || ship.phase !== "quotes_sent") return state;
  return simulateQuoteReplies(state, shipmentId);
}

export function selectBookingCarrier(
  state: ShippingDemoState,
  shipmentId: string,
  carrierId: string,
): ShippingDemoState {
  return updateShipment(state, shipmentId, {
    selectedBookingCarrierId: carrierId,
    phase: "booking_pending",
  });
}

export function approveBookingConfirmation(state: ShippingDemoState, shipmentId: string): ShippingDemoState {
  const ship = state.shipments.find((s) => s.id === shipmentId);
  if (!ship?.selectedBookingCarrierId) return state;
  const c = SHIPPING_CARRIERS.find((x) => x.id === ship.selectedBookingCarrierId);
  if (!c) return state;
  const mail = buildBookingConfirmationEmail(ship, ship.selectedBookingCarrierId);
  let next = pushOutbox(state, [
    {
      shipmentId,
      to: mail.to,
      subject: mail.subject,
      approvedBy: OAKMERE_OPERATOR.name,
      bodyPlain: mail.bodyHtml.replace(/<[^>]+>/g, " "),
      bodyHtml: mail.bodyHtml,
    },
  ]);
  return updateShipment(next, shipmentId, { bookingConfirmationApproved: true });
}

export function approveCustomerShipNotice(state: ShippingDemoState, shipmentId: string): ShippingDemoState {
  const ship = state.shipments.find((s) => s.id === shipmentId);
  if (!ship?.bookingConfirmationApproved) return state;
  const carrierId = ship.selectedBookingCarrierId!;
  const mail = buildCustomerShipNoticeEmail(ship, carrierId);
  let next = pushOutbox(state, [
    {
      shipmentId,
      to: mail.to,
      subject: mail.subject,
      approvedBy: OAKMERE_OPERATOR.name,
      bodyPlain: mail.bodyHtml.replace(/<[^>]+>/g, " "),
      bodyHtml: mail.bodyHtml,
    },
  ]);
  return updateShipment(next, shipmentId, { customerNoticeApproved: true });
}

export function commitErpBooking(state: ShippingDemoState, shipmentId: string): ShippingDemoState {
  const ship = state.shipments.find((s) => s.id === shipmentId);
  if (!ship?.customerNoticeApproved || !ship.selectedBookingCarrierId) return state;
  const c = SHIPPING_CARRIERS.find((x) => x.id === ship.selectedBookingCarrierId);
  const draft = ship.carrierDrafts.find((d) => d.carrierId === ship.selectedBookingCarrierId);
  const rate = draft?.reply?.rateUsd;
  if (ship.erpSimulateTimeout && ship.erpWriteStatus !== "timeout") {
    return updateShipment({ ...state, banner: null }, shipmentId, {
      erpWriteStatus: "timeout",
    });
  }
  if (ship.erpWriteStatus === "timeout") {
    return state;
  }
  const pickup = draft?.reply?.pickupChangedTo ?? draft?.reply?.pickupDate ?? ship.readyDate;
  const detail = `SO_FREIGHT ${ship.soNumber} · CARRIER ${c?.name ?? "—"} · RATE ${rate != null ? `$${(rate / 100).toLocaleString()}` : "—"} · PICKUP ${formatDemoDate(pickup)}`;
  return updateShipment(state, shipmentId, {
    erpWriteStatus: "success",
    erpWriteDetail: detail,
    erpLastWriteAt: SHIPPING_DEMO_ERP_WRITE_AT,
    phase: "booked",
    cardPill: "booked",
  });
}

export function retryErpBooking(state: ShippingDemoState, shipmentId: string): ShippingDemoState {
  const ship = state.shipments.find((s) => s.id === shipmentId);
  if (!ship || ship.erpWriteStatus !== "timeout") return state;
  const c = SHIPPING_CARRIERS.find((x) => x.id === ship.selectedBookingCarrierId);
  const draft = ship.carrierDrafts.find((d) => d.carrierId === ship.selectedBookingCarrierId);
  const rate = draft?.reply?.rateUsd;
  const pickup = draft?.reply?.pickupDate ?? ship.readyDate;
  const detail = `SO_FREIGHT ${ship.soNumber} · CARRIER ${c?.name ?? "—"} · RATE ${rate != null ? `$${(rate / 100).toLocaleString()}` : "—"} · PICKUP ${formatDemoDate(pickup)}`;
  return updateShipment(state, shipmentId, {
    erpWriteStatus: "success",
    erpWriteDetail: detail,
    erpLastWriteAt: SHIPPING_DEMO_ERP_WRITE_AT,
    phase: "booked",
    cardPill: "booked",
  });
}

export function approveClarifyingReply(state: ShippingDemoState, shipmentId: string, carrierId: string): ShippingDemoState {
  return updateShipment(state, shipmentId, {
    carrierDrafts: state.shipments
      .find((s) => s.id === shipmentId)!
      .carrierDrafts.map((d) =>
        d.carrierId === carrierId
          ? {
              ...d,
              clarifyingDraftApproved: true,
              reply: d.reply
                ? { ...d.reply, transitDays: d.reply.transitDays ?? 4, missingTransit: false }
                : d.reply,
            }
          : d,
      ),
  });
}

export function canApproveSend(state: ShippingDemoState, shipmentId: string): boolean {
  const ship = state.shipments.find((s) => s.id === shipmentId);
  return !!ship && allDraftChipsPass(ship) && ship.phase === "quote_drafts";
}

export interface QuoteRow {
  carrierId: string;
  carrierName: string;
  rateUsd: number | null;
  transitDays: number | null;
  pickupDate: string | null;
  accessorials: string[];
  deliveryDate: string | null;
  needByDate: string;
  missesNeedBy: boolean;
  bestRate: boolean;
  bestValue: boolean;
}

export function quoteComparisonRows(state: ShippingDemoState, shipmentId: string): QuoteRow[] {
  const ship = state.shipments.find((s) => s.id === shipmentId);
  if (!ship) return [];
  const needBy = new Date(ship.needByDate + "T23:59:59-06:00");
  const rows: QuoteRow[] = ship.carrierDrafts
    .filter((d) => d.reply && d.reply.rateUsd != null)
    .map((d) => {
      const days = d.reply!.transitDays ?? 99;
      const pickup = new Date((d.reply!.pickupChangedTo ?? d.reply!.pickupDate ?? ship.readyDate) + "T12:00:00-06:00");
      const delivery = new Date(pickup);
      delivery.setDate(delivery.getDate() + days);
      const deliveryIso = delivery.toISOString().slice(0, 10);
      return {
        carrierId: d.carrierId,
        carrierName: d.carrierName,
        rateUsd: d.reply!.rateUsd,
        transitDays: d.reply!.transitDays,
        pickupDate: d.reply!.pickupChangedTo ?? d.reply!.pickupDate,
        accessorials: d.reply!.accessorials,
        deliveryDate: deliveryIso,
        needByDate: ship.needByDate,
        missesNeedBy: delivery > needBy,
        bestRate: false,
        bestValue: false,
      };
    });
  if (rows.length === 0) return rows;
  const minRate = Math.min(...rows.map((r) => r.rateUsd ?? Infinity));
  rows.forEach((r) => {
    r.bestRate = r.rateUsd === minRate;
  });
  const onTime = rows.filter((r) => !r.missesNeedBy);
  const pool = onTime.length > 0 ? onTime : rows;
  const bestVal = pool.reduce((a, b) => ((a.rateUsd ?? Infinity) < (b.rateUsd ?? Infinity) ? a : b));
  rows.forEach((r) => {
    r.bestValue = r.carrierId === bestVal.carrierId;
  });
  return rows;
}