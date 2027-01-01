import type { OutboundSupplierPo, PoLineItem } from "@/lib/vendor-demo/types";

export function buildOutboundPo(
  lines: PoLineItem[],
  needByDate: string,
): OutboundSupplierPo {
  const subtotal = lines.reduce((s, l) => s + l.qty * l.unitPrice, 0);
  return { lines, needByDate, subtotal };
}