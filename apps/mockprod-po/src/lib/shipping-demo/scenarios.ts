import { buildInitialShippingDemoState, updateShipment } from "@/lib/shipping-demo/fixtures";
import { simulateQuoteReplies } from "@/lib/shipping-demo/reducer";
import type { ShippingDemoState } from "@/lib/shipping-demo/types";

export type ShippingPresenterScenario =
  | "baseline"
  | "missing-transit"
  | "address-bad-zip"
  | "pickup-change"
  | "duplicate-quote"
  | "erp-timeout";

export function applyShippingScenario(id: ShippingPresenterScenario): ShippingDemoState {
  const base = buildInitialShippingDemoState();
  if (id === "baseline") return base;

  if (id === "address-bad-zip") {
    let st = { ...base, selectedShipmentId: "ship-kessler" };
    st = updateShipment(st, "ship-kessler", {
      addressIssue: "bad_zip",
      shipToLine: "2200 Gemini Pkwy, Columbus, OH 00000",
      cardPill: "to_approve",
    });
    return {
      ...st,
      banner: {
        tone: "error",
        title: "Address failed validation",
        detail: "ZIP must be corrected before carrier drafts can be approved.",
      },
    };
  }

  if (id === "duplicate-quote") {
    const sent = simulateQuoteReplies(
      {
        ...base,
        shipments: base.shipments.map((s) =>
          s.id === "ship-granary"
            ? {
                ...s,
                quoteRequestedOnDemoDay: true,
                phase: "quotes_sent",
                cardPill: "quotes_in",
                carrierDrafts: s.carrierDrafts.map((d) => ({ ...d, sendStatus: "sent" as const })),
              }
            : s,
        ),
      },
      "ship-granary",
    );
    return {
      ...sent,
      banner: {
        tone: "warn",
        title: "Already requested today",
        detail: "SO-10491 carrier quotes were approved earlier this demo day.",
      },
    };
  }

  if (id === "missing-transit" || id === "pickup-change" || id === "erp-timeout") {
    let state = base;
    state = {
      ...state,
      shipments: state.shipments.map((s) => {
        if (s.id !== "ship-granary") return s;
        const drafts = s.carrierDrafts.map((d) => ({ ...d, sendStatus: "sent" as const }));
        let next = {
          ...s,
          phase: "quotes_sent" as const,
          cardPill: "quotes_in" as const,
          quoteRequestedOnDemoDay: true,
          carrierDrafts: drafts,
        };
        if (id === "erp-timeout") next = { ...next, erpSimulateTimeout: true };
        return next;
      }),
    };
    state = simulateQuoteReplies(state, "ship-granary");
    if (id === "missing-transit") {
      state = {
        ...state,
        banner: {
          tone: "warn",
          title: "Missing transit time",
          detail: "Lakeshore returned a rate without transit days. Draft a clarifying reply before booking.",
        },
        shipments: state.shipments.map((s) =>
          s.id === "ship-granary"
            ? {
                ...s,
                phase: "comparing",
                carrierDrafts: s.carrierDrafts.map((d) =>
                  d.carrierId === "lakeshore" && d.reply
                    ? {
                        ...d,
                        reply: { ...d.reply, transitDays: null, missingTransit: true },
                      }
                    : d,
                ),
              }
            : s,
        ),
      };
    }
    if (id === "pickup-change") {
      state = {
        ...state,
        shipments: state.shipments.map((s) =>
          s.id === "ship-granary"
            ? {
                ...s,
                phase: "comparing",
                carrierDrafts: s.carrierDrafts.map((d) =>
                  d.carrierId === "redvane" && d.reply
                    ? {
                        ...d,
                        reply: {
                          ...d.reply,
                          pickupChangedTo: "2027-01-13",
                        },
                      }
                    : d,
                ),
              }
            : s,
        ),
        banner: {
          tone: "info",
          title: "Pickup date moved",
          detail: "Redvane moved pickup to Tue, Jan 13. Reconcile with production before booking.",
        },
      };
    }
    if (id === "erp-timeout") {
      state = {
        ...state,
        selectedShipmentId: "ship-granary",
        shipments: state.shipments.map((s) =>
          s.id === "ship-granary"
            ? {
                ...s,
                phase: "booking_pending",
                selectedBookingCarrierId: "lakeshore",
                bookingConfirmationApproved: true,
                customerNoticeApproved: true,
                erpWriteStatus: "timeout",
              }
            : s,
        ),
        banner: {
          tone: "error",
          title: "ERP write timed out",
          detail: "Global Shop did not acknowledge the sales order update. Retry when ready.",
        },
      };
    }
    return state;
  }

  return base;
}