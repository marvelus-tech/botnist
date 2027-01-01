import type { ExtractedPo } from "@/lib/types";

const DEFAULT_TAX_RATE = 0.07;
const DEFAULT_TAX_LABEL = "Sales tax (7.0%)";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function money(n: number) {
  return usd.format(n);
}

export function computedRollup(
  po: Pick<ExtractedPo, "lines" | "freight" | "tax_rate">,
): {
  subtotal: number;
  tax: number;
  freight: number;
  total: number;
} {
  const rate = po.tax_rate ?? DEFAULT_TAX_RATE;
  const lineTotals = po.lines.map((l) =>
    Math.round(l.quantity * l.unit_price * 100) / 100,
  );
  const subtotal =
    Math.round(lineTotals.reduce((s, line_total) => s + line_total, 0) * 100) /
    100;
  const tax = Math.round(subtotal * rate * 100) / 100;
  const freight = po.freight ?? 0;
  const total = Math.round((subtotal + tax + freight) * 100) / 100;
  return { subtotal, tax, freight, total };
}

/** ERP / writes always use live line math, never a stale PO total. */
export function erpOrderTotal(po: ExtractedPo) {
  return computedRollup(po).total;
}

export function totalDiscrepancy(po: ExtractedPo): number | null {
  const { total: computed } = computedRollup(po);
  if (Math.abs(computed - po.total) <= 0.02) return null;
  return Math.round((po.total - computed) * 100) / 100;
}

export function recalculatePoTotals(po: ExtractedPo): ExtractedPo {
  const rate = po.tax_rate ?? DEFAULT_TAX_RATE;
  const lines = po.lines.map((l) => {
    const line_total = Math.round(l.quantity * l.unit_price * 100) / 100;
    return { ...l, line_total };
  });
  const { subtotal, tax, freight, total: computed } = computedRollup({
    lines,
    tax_rate: rate,
    freight: po.freight,
  });
  const keepMismatch = Boolean(po._demo?.declaredTotalMismatch);
  const total = keepMismatch ? po.total : computed;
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

export function fixDeclaredTotal(po: ExtractedPo): ExtractedPo {
  const next = recalculatePoTotals({
    ...po,
    _demo: { ...po._demo, declaredTotalMismatch: false },
  });
  return { ...next, total: computedRollup(next).total };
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