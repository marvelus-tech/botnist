import { vendorById } from "@/lib/vendor-demo/vendors";
import type { BatchPoDraft, OutboundSupplierPo, VendorOrder } from "@/lib/vendor-demo/types";

const OAKMERE = {
  name: "Oakmere Industrial Supply",
  tagline: "MRO · fabrication · vendor-managed inventory",
  address: "2200 Dockline Drive, Oakmere, IL 60124",
};

type PoSource = Pick<VendorOrder, "poNumber" | "vendorId" | "outboundPo"> | BatchPoDraft;

function linesFromDraft(d: PoSource): OutboundSupplierPo["lines"] {
  if ("outboundPo" in d) return d.outboundPo.lines;
  return d.lines;
}

function needByFromDraft(d: PoSource): string {
  if ("outboundPo" in d) return d.outboundPo.needByDate;
  return d.needByDate;
}

function poNumberFromDraft(d: PoSource): string {
  return d.poNumber;
}

export function SupplierPoPreview({ draft }: { draft: PoSource }) {
  const vendor = vendorById(draft.vendorId);
  const lines = linesFromDraft(draft);
  const needBy = needByFromDraft(draft);
  const poNumber = poNumberFromDraft(draft);
  const subtotal = lines.reduce((s, l) => s + l.qty * l.unitPrice, 0);

  return (
    <article
      data-testid="supplier-po-preview"
      className="rounded-xl border border-[var(--color-line)] bg-white p-4 text-sm shadow-inner"
    >
      <p className="font-display text-lg">{OAKMERE.name}</p>
      <p className="text-[10px] uppercase tracking-wide text-[var(--color-muted)]">
        {OAKMERE.tagline}
      </p>
      <p className="mt-1 font-mono-ui text-[10px] text-[var(--color-muted)]">{OAKMERE.address}</p>
      <p className="mt-4 font-mono-ui text-xs font-medium">PURCHASE ORDER {poNumber}</p>
      <div className="mt-3 rounded-lg bg-[var(--color-paper)] p-3">
        <p className="font-mono-ui text-[10px] uppercase text-[var(--color-muted)]">Vendor</p>
        <p className="font-medium">{vendor.name}</p>
        <p className="text-xs text-[var(--color-muted)]">{vendor.address}</p>
      </div>
      <p className="mt-3 font-mono-ui text-xs text-[var(--color-muted)]">Need-by: {needBy}</p>
      <table className="mt-3 w-full font-mono-ui text-xs">
        <thead>
          <tr className="border-b border-[var(--color-line)] text-left text-[var(--color-muted)]">
            <th className="pb-1">Item</th>
            <th className="pb-1">Qty</th>
            <th className="pb-1 text-right">Price</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((l) => (
            <tr key={l.sku} className="border-b border-[var(--color-line)]/60">
              <td className="py-1 pr-2">
                <span className="text-[var(--color-ink)]">{l.description}</span>
                <span className="block text-[10px] text-[var(--color-muted)]">{l.sku}</span>
              </td>
              <td className="py-1">{l.qty}</td>
              <td className="py-1 text-right">${l.unitPrice.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-right font-mono-ui text-xs">
        Subtotal ${subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
      </p>
    </article>
  );
}