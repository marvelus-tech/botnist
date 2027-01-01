import { SHIPPING_CARRIERS } from "@/lib/shipping-demo/carriers";
import { draftCheckChips, refreshDraftChips } from "@/lib/shipping-demo/checks";
import { OAKMERE_DOCK } from "@/lib/shipping-demo/constants";
import { shippingHighlightHtml, shippingHighlightMissing } from "@/lib/shipping-demo/highlight";
import { OAKMERE_OPERATOR } from "@/lib/vendor-demo/operators";
import type {
  CarrierDraft,
  Shipment,
  ShippingDemoState,
  ToneEmailSample,
} from "@/lib/shipping-demo/types";

type DraftShipmentFields = Pick<
  Shipment,
  "soNumber" | "palletsLabel" | "weightLb" | "shipToLine" | "leavesLabel" | "whatWhere"
>;

function buildDraftBody(
  shipment: DraftShipmentFields,
  carrierTone: "warm" | "formal" | "buddy" | "concise",
): string {
  const w =
    shipment.weightLb != null
      ? shippingHighlightHtml(`${shipment.weightLb.toLocaleString()} lb total`)
      : shippingHighlightMissing();
  const pallets = shippingHighlightHtml(shipment.palletsLabel);
  const addr = shippingHighlightHtml(shipment.shipToLine);
  const ready = shippingHighlightHtml(shipment.leavesLabel);
  const dock = OAKMERE_DOCK;
  const op = OAKMERE_OPERATOR.name;

  const open =
    carrierTone === "warm"
      ? "Hope your week is going well. Could you quote this one?"
      : carrierTone === "formal"
        ? "Please provide an LTL quote for the shipment below."
        : carrierTone === "buddy"
          ? "Got another Oakmere pull when you have a minute."
          : "Quote request — details below.";

  return `<p>${open}</p>
<p><strong>${shipment.soNumber}</strong> · ${shipment.whatWhere}</p>
<ul>
<li>Size: ${pallets}</li>
<li>Weight: ${w}</li>
<li>Ship to: ${addr}</li>
<li>Ready: ${ready}</li>
</ul>
<p>Pickup: ${dock}</p>
<p>Thanks,<br/>${op}<br/>Oakmere Industrial</p>`;
}

function carrierDraftsFor(seed: ShipmentSeed): CarrierDraft[] {
  const toneMap = ["warm", "formal", "buddy", "concise"] as const;
  const chips = draftCheckChips({ ...seed, carrierDrafts: [] });
  return SHIPPING_CARRIERS.map((c, i) => {
    const tone = toneMap[i] ?? "formal";
    return {
      carrierId: c.id,
      carrierName: c.name,
      contactName: c.contact,
      subject: `Quote please, ${seed.soNumber} to ${seed.shipToLine.split(",").slice(-2)[0]?.trim() ?? "destination"}`,
      bodyHtml: buildDraftBody(seed, tone),
      chips,
      sendStatus: "draft" as const,
      reply: null,
    };
  });
}

type ShipmentSeed = Omit<Shipment, "carrierDrafts">;

function granaryShipment(): Shipment {
  const base: ShipmentSeed = {
    id: "ship-granary",
    customerName: "Granary Hill Markets",
    whatWhere: "Workbenches and lockers to Lincoln, NE",
    soNumber: "SO-10491",
    cardPill: "to_approve" as const,
    phase: "quote_drafts" as const,
    palletsLabel: "4 pallets 48 x 40 x 62 in",
    weightLb: 2130,
    shipToLine: "1408 Sandhill Pkwy, Lincoln, NE 68521",
    leavesLabel: "Mon, Jan 11 · SO-10491",
    readyDate: "2027-01-11",
    needByDate: "2027-01-16",
    addressIssue: null,
    quoteRequestedOnDemoDay: false,
    selectedBookingCarrierId: null,
    bookingConfirmationApproved: false,
    customerNoticeApproved: false,
    erpWriteStatus: "idle" as const,
    erpWriteDetail: null,
    erpLastWriteAt: null,
    docs: {
      salesOrder: {
        title: "Sales order SO-10491",
        body: "Granary Hill Markets · 24 workbenches, 18 lockers · ship Lincoln NE · need by Jan 16, 2027.",
      },
      packingList: {
        title: "Packing list PL-10491-A",
        body: "4 pallets 48×40×62 in · 2,130 lb total · shrink-wrapped per pallet.",
      },
      deliveryReq: {
        title: "Delivery requirements",
        body: "Commercial dock · receiving 7am–3pm CST · no appointment required.",
      },
    },
  };
  return { ...base, carrierDrafts: carrierDraftsFor(base) };
}

function otherShipments(): Shipment[] {
  const specs = [
    {
      id: "ship-kessler",
      customerName: "Kessler-Dunn Industrial Supply",
      whatWhere: "Utility carts to Columbus, OH",
      soNumber: "SO-10492",
      cardPill: "ready" as const,
      palletsLabel: "2 pallets 48 x 40 x 48 in",
      weightLb: 980,
      shipToLine: "2200 Gemini Pkwy, Columbus, OH 43240",
      leavesLabel: "Tue, Jan 12 · SO-10492",
      needByDate: "2027-01-18",
    },
    {
      id: "ship-tessaro",
      customerName: "Tessaro Precision Machining",
      whatWhere: "Tool cabinets to Rockford, IL",
      soNumber: "SO-10493",
      cardPill: "ready" as const,
      palletsLabel: "3 pallets 48 x 40 x 55 in",
      weightLb: 1640,
      shipToLine: "901 Halsted Rd, Rockford, IL 61109",
      leavesLabel: "Wed, Jan 13 · SO-10493",
      needByDate: "2027-01-19",
    },
    {
      id: "ship-hemlock",
      customerName: "Hemlock Bay Foods",
      whatWhere: "Shelving units to Petoskey, MI",
      soNumber: "SO-10494",
      cardPill: "no_weight" as const,
      palletsLabel: "5 pallets 48 x 40 x 72 in",
      weightLb: null as number | null,
      shipToLine: "118 Harbor Ln, Petoskey, MI 49770",
      leavesLabel: "Thu, Jan 14 · SO-10494",
      needByDate: "2027-01-21",
    },
    {
      id: "ship-halberd",
      customerName: "Halberd Industrial Distribution",
      whatWhere: "Platform trucks to Milwaukee, WI",
      soNumber: "SO-10495",
      cardPill: "ready" as const,
      palletsLabel: "2 pallets 48 x 40 x 50 in",
      weightLb: 1120,
      shipToLine: "4550 W Canal St, Milwaukee, WI 53223",
      leavesLabel: "Fri, Jan 15 · SO-10495",
      needByDate: "2027-01-22",
    },
  ];

  return specs.map((s) => {
    const shipment: Shipment = {
      ...s,
      phase: "quote_drafts",
      readyDate: s.leavesLabel.includes("Jan 12")
        ? "2027-01-12"
        : s.leavesLabel.includes("Jan 13")
          ? "2027-01-13"
          : s.leavesLabel.includes("Jan 14")
            ? "2027-01-14"
            : "2027-01-15",
      addressIssue: null,
      quoteRequestedOnDemoDay: false,
      selectedBookingCarrierId: null,
      bookingConfirmationApproved: false,
      customerNoticeApproved: false,
      erpWriteStatus: "idle",
      erpWriteDetail: null,
      erpLastWriteAt: null,
      docs: {
        salesOrder: { title: `Sales order ${s.soNumber}`, body: `${s.customerName} · ${s.whatWhere}` },
        packingList: {
          title: `Packing list ${s.soNumber}`,
          body:
            s.weightLb != null
              ? `${s.palletsLabel} · ${s.weightLb.toLocaleString()} lb total`
              : `${s.palletsLabel} · weight not posted from scale yet`,
        },
        deliveryReq: { title: "Delivery requirements", body: "Standard commercial receiving." },
      },
      carrierDrafts: [],
    };
    const { carrierDrafts: _, ...seed } = shipment;
    shipment.carrierDrafts = carrierDraftsFor(seed);
    return shipment;
  });
}

const TONE_SAMPLES: ToneEmailSample[] = [
  {
    id: "t1",
    from: "Dana Reeves · 2024",
    subject: "Quote for PO-44102 lane",
    excerpt:
      "Hi team — need a quick quote on 3 skids Fort Wayne to Dayton. Pickup dock 3, ready Thursday. Thanks, Dana",
  },
  {
    id: "t2",
    from: "Dana Reeves · 2025",
    subject: "Oakmere / Redvane weekly",
    excerpt:
      "Marisol — same drill as last time: pallets and weight below, ship-to highlighted. Let me know if liftgate is included.",
  },
  {
    id: "t3",
    from: "Dana Reeves · 2026",
    subject: "LTL quote SO-10288",
    excerpt:
      "Could you quote this one? Details in the thread. Pickup Fort Wayne, need delivery by the 20th.",
  },
];

export function buildInitialShippingDemoState(): ShippingDemoState {
  const shipments = [granaryShipment(), ...otherShipments()];
  return {
    selectedShipmentId: "ship-granary",
    shipments,
    outbox: [],
    toneSamples: TONE_SAMPLES,
    banner: null,
    showPackingListForShipmentId: null,
  };
}

export function shipmentById(state: ShippingDemoState, id: string): Shipment | undefined {
  return state.shipments.find((s) => s.id === id);
}

export function updateShipment(
  state: ShippingDemoState,
  id: string,
  patch: Partial<Shipment>,
): ShippingDemoState {
  return {
    ...state,
    shipments: state.shipments.map((s) => {
      if (s.id !== id) return s;
      const next = { ...s, ...patch };
      if (
        patch.weightLb !== undefined ||
        patch.addressIssue !== undefined ||
        patch.shipToLine !== undefined ||
        patch.palletsLabel
      ) {
        next.carrierDrafts = refreshDraftChips(next, next.carrierDrafts);
        next.carrierDrafts = next.carrierDrafts.map((d) => ({
          ...d,
          bodyHtml: buildDraftBody(next, "formal"),
        }));
        // rebuild with per-carrier tone
        const toneMap = ["warm", "formal", "buddy", "concise"] as const;
        next.carrierDrafts = next.carrierDrafts.map((d, i) => ({
          ...d,
          bodyHtml: buildDraftBody(next, toneMap[i] ?? "formal"),
        }));
      }
      return next;
    }),
  };
}