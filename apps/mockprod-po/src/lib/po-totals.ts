import type { ExtractedPo } from "@/lib/types";

const DEFAULT_TAX_RATE = 0.07;
const DEFAULT_TAX_LABEL = "Sales tax (7.0%)";

export function money(n: number) {
  return `$${n.toFixed(2)}`;
}

export function recalculatePoTotals(po: ExtractedPo): ExtractedPo {
  const rate = po.tax_rate ?? DEFAULT_TAX_RATE;
  const lines = po.lines.map((l) => {
    const line_total = Math.round(l.quantity * l.unit_price * 100) / 100;
    return { ...l, line_total };
  });
  const subtotal = Math.round(lines.reduce((s, l) => s + l.line_total, 0) * 100) / 100;
  const tax = Math.round(subtotal * rate * 100) / 100;
  const freight = po.freight ?? 0;
  const total = Math.round((subtotal + tax + freight) * 100) / 100;
  return {
    ...po,
    lines,
    subtotal,
    tax,
    freight,
    total,
    tax_rate: rate,
    tax_label: po.tax_label ?? DEFAULT_TAX_LABEL,
  };
}

export function defaultTaxMeta(sampleId?: string) {
  switch (sampleId) {
    case "harbor-scan":
      return { tax_rate: 0.06, tax_label: "Maryland sales tax (6.0%)" };
    case "tcb-email":
      return { tax_rate: 0.0725, tax_label: "Ohio sales tax (7.25%)" };
    default:
      return { tax_rate: 0.07, tax_label: "Indiana sales tax (7.0%)" };
  }
}