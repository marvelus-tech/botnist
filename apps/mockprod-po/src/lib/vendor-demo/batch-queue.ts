import { addDays, isoDate, VENDOR_DEMO_TODAY } from "@/lib/vendor-demo/dates";
import { vendorById } from "@/lib/vendor-demo/vendors";
import type { BatchPoDraft, PoLineItem } from "@/lib/vendor-demo/types";

const VENDOR_ROTATION = ["tolland", "calder", "whitlow", "fennimore"] as const;

const LINE_TEMPLATES: { vendorId: (typeof VENDOR_ROTATION)[number]; summary: string; lines: PoLineItem[] }[] = [
  {
    vendorId: "tolland",
    summary: "1,000 × M8 flange bolts",
    lines: [{ sku: "M8-FLG", description: "M8 flange bolt zinc", qty: 1000, unitPrice: 0.18 }],
  },
  {
    vendorId: "calder",
    summary: "32 sticks 2×2 tube",
    lines: [{ sku: "TUBE-2X2", description: "2×2 square tube 20 ft", qty: 32, unitPrice: 42.5 }],
  },
  {
    vendorId: "whitlow",
    summary: "96 caster sets",
    lines: [{ sku: "CSTR-5", description: "5 in poly caster set", qty: 96, unitPrice: 28.75 }],
  },
  {
    vendorId: "fennimore",
    summary: "120 cart frames powder coat",
    lines: [{ sku: "PC-UC120", description: "Powder coat lot UC-120", qty: 120, unitPrice: 14.2 }],
  },
];

function subtotal(lines: PoLineItem[]): number {
  return lines.reduce((s, l) => s + l.qty * l.unitPrice, 0);
}

export function sampleBatchQueue(): BatchPoDraft[] {
  const needBy = isoDate(addDays(VENDOR_DEMO_TODAY, 8));
  const items: BatchPoDraft[] = [];
  for (let i = 0; i < 24; i++) {
    const tmpl = LINE_TEMPLATES[i % LINE_TEMPLATES.length]!;
    const poNumber = `PO-${45221 + i}`;
    const isException = tmpl.vendorId === "fennimore" && i === 7;
    const actualVendorId = tmpl.vendorId;
    const actualVendor = vendorById(actualVendorId);

    items.push({
      id: `b${i + 1}`,
      vendorId: actualVendorId,
      vendorName: actualVendor.name,
      poNumber,
      lineSummary: isException ? "Powder coat frames — wrong PDF" : tmpl.summary,
      needByDate: needBy,
      lines: tmpl.lines,
      emailSubject: `${poNumber} — ${actualVendor.category}`,
      emailBody: `Please confirm receipt of ${poNumber} attached. Need-by ${needBy}.`,
      attachmentOk: !isException,
      exceptionReason: isException
        ? "Attachment shows Calder letterhead, not Fennimore."
        : undefined,
      checksPass: !isException,
    });
  }

  return items;
}

export function batchReadyCount(queue: BatchPoDraft[]): number {
  return queue.filter((b) => b.checksPass && !b.approved).length;
}

export function batchExceptionCount(queue: BatchPoDraft[]): number {
  return queue.filter((b) => !b.checksPass).length;
}