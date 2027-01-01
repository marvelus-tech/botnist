import { SHIPPING_CARRIERS } from "@/lib/shipping-demo/carriers";
import { OAKMERE_DOCK } from "@/lib/shipping-demo/constants";
import { shippingHighlightHtml, shippingHighlightMissing } from "@/lib/shipping-demo/highlight";
import { formatDemoDate } from "@/lib/shipping-demo/dates";
import { OAKMERE_OPERATOR } from "@/lib/vendor-demo/operators";
import type { CarrierQuoteReply, Shipment } from "@/lib/shipping-demo/types";

type DraftFields = Pick<
  Shipment,
  "soNumber" | "palletsLabel" | "weightLb" | "shipToLine" | "leavesLabel" | "whatWhere"
>;

const first = (name: string) => name.split(/\s+/)[0] ?? name;

export function buildQuoteDraftBody(
  shipment: DraftFields,
  carrierId: string,
  contactName: string,
): string {
  const hi = first(contactName);
  const w =
    shipment.weightLb != null
      ? shippingHighlightHtml(`${shipment.weightLb.toLocaleString()} lb total`)
      : shippingHighlightMissing();
  const pallets = shippingHighlightHtml(shipment.palletsLabel);
  const addr = shippingHighlightHtml(shipment.shipToLine);
  const ready = shippingHighlightHtml(shipment.leavesLabel);
  const dock = OAKMERE_DOCK;

  const intro =
    carrierId === "redvane"
      ? `Hi ${hi}, hope your week is going well. Another one for you — can you price this out for me?`
      : carrierId === "lakeshore"
        ? `Hi ${hi}, quick LTL quote when you have a chance.`
        : carrierId === "prairie"
          ? `Hey ${hi} — got another Oakmere pull headed your way.`
          : `Hi ${hi}, can you quote the lane below?`;

  const closer =
    carrierId === "prairie"
      ? "Thanks,<br/>"
      : "Appreciate it,<br/>";

  return `<div class="shipping-email-body text-sm leading-relaxed text-[var(--color-ink)]">
<p>${intro}</p>
<p class="mt-3">${shipment.soNumber} · ${shipment.whatWhere}</p>
<p class="mt-2">${pallets}</p>
<p>${w}</p>
<p>${addr}</p>
<p>Ready ${ready}</p>
<p class="mt-3">Pickup at ${dock}.</p>
<p class="mt-4">${closer}${OAKMERE_OPERATOR.name}<br/>Oakmere Industrial</p>
</div>`;
}

export function buildReplyQuoteText(
  carrierId: string,
  contactName: string,
  reply: CarrierQuoteReply,
): string {
  const hi = "Dana";
  if (reply.declinedReason) {
    return `Hi ${hi}, we’re full on that lane through Jan 18 — sorry we can’t help on ${carrierId}. — ${contactName}`;
  }
  const rate = reply.rateUsd != null ? `$${(reply.rateUsd / 100).toLocaleString()}` : "—";
  const transit =
    reply.transitDays != null ? `${reply.transitDays} business days` : "transit TBD";
  const pickup = formatDemoDate(reply.pickupChangedTo ?? reply.pickupDate);
  const acc =
    reply.accessorials.length > 0 ? ` Includes ${reply.accessorials.join(", ")}.` : "";
  return `Hi ${hi}, linehaul ${rate}, ${transit}, pickup ${pickup}.${acc} — ${contactName}`;
}

export function formatRateUsd(cents: number | null): string {
  if (cents == null) return "—";
  return `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 0 })}`;
}

export function buildBookingConfirmationEmail(
  ship: Shipment,
  carrierId: string,
): { to: string; subject: string; bodyHtml: string } {
  const c = SHIPPING_CARRIERS.find((x) => x.id === carrierId)!;
  const draft = ship.carrierDrafts.find((d) => d.carrierId === carrierId);
  const rate = formatRateUsd(draft?.reply?.rateUsd ?? null);
  const pickupIso = draft?.reply?.pickupChangedTo ?? draft?.reply?.pickupDate ?? ship.readyDate;
  const pickup = formatDemoDate(pickupIso);
  return {
    to: `${c.contact} <${c.email}>`,
    subject: `Book pickup — ${ship.soNumber}`,
    bodyHtml: `<div class="shipping-email-body text-sm leading-relaxed">
<p>Hi ${first(c.contact)},</p>
<p class="mt-3">Please book the quoted move for <strong>${ship.soNumber}</strong>.</p>
<p class="mt-2">${ship.palletsLabel} · ${ship.weightLb?.toLocaleString() ?? "—"} lb</p>
<p>${ship.shipToLine}</p>
<p class="mt-2">Agreed rate ${shippingHighlightHtml(rate)} · pickup ${shippingHighlightHtml(pickup)}</p>
<p class="mt-4">Appreciate it,<br/>${OAKMERE_OPERATOR.name}<br/>Oakmere Industrial</p>
</div>`,
  };
}

export function buildCustomerShipNoticeEmail(ship: Shipment, carrierId: string): {
  to: string;
  subject: string;
  bodyHtml: string;
} {
  const c = SHIPPING_CARRIERS.find((x) => x.id === carrierId)!;
  const draft = ship.carrierDrafts.find((d) => d.carrierId === carrierId);
  const pickupIso = draft?.reply?.pickupChangedTo ?? draft?.reply?.pickupDate ?? ship.readyDate;
  const pickup = formatDemoDate(pickupIso);
  const days = draft?.reply?.transitDays ?? 4;
  const eta = new Date(pickupIso + "T12:00:00-06:00");
  eta.setDate(eta.getDate() + days);
  const etaLabel = formatDemoDate(eta.toISOString().slice(0, 10));
  const recv = ship.docs.deliveryReq.receivingContactName;
  const hi = recv ? first(recv) : "there";
  const appt =
    ship.docs.deliveryReq.body.includes("appointment") ||
    ship.docs.deliveryReq.body.includes("Appointment")
      ? "Please keep your dock appointment on file — we'll send PRO once the carrier confirms."
      : "";
  return {
    to: recv
      ? `${recv} <receiving@granaryhillmarkets.example>`
      : `${ship.customerName} <shipping@granaryhill.example>`,
    subject: `${ship.soNumber} — freight scheduled`,
    bodyHtml: `<div class="shipping-email-body text-sm leading-relaxed">
<p>Hi ${hi},</p>
<p class="mt-3">Your order <strong>${ship.soNumber}</strong> (${ship.whatWhere}) is scheduled to ship from our Fort Wayne dock.</p>
<p class="mt-2">Carrier: ${c.name}</p>
<p>Pickup: ${pickup}</p>
<p>Estimated delivery: ${etaLabel}</p>
<p>PRO / ref: ${ship.soNumber.replace("SO-", "PRO-")}-Oakmere</p>
${appt ? `<p class="mt-2">${appt}</p>` : ""}
<p class="mt-4">Thanks,<br/>${OAKMERE_OPERATOR.name}<br/>Oakmere Industrial</p>
</div>`,
  };
}