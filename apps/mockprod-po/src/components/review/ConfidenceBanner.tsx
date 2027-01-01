"use client";

import type { PoLine } from "@/lib/types";
import { listPrice } from "@/lib/catalog-prices";
import { money } from "@/lib/po-totals";

export function findUncertainLineIndex(lines: PoLine[]): number {
  return lines.findIndex(
    (l) =>
      l.read_confidence != null &&
      l.read_confidence < 0.75 &&
      (l.part_alternatives?.length ?? 0) > 1,
  );
}

export function ConfidenceBanner({
  lineIndex,
  line,
  parts,
  onPick,
}: {
  lineIndex: number;
  line: PoLine;
  parts: { part_number: string; list_price: number; description?: string }[];
  onPick: (partNumber: string, unitPrice: number) => void;
}) {
  const options = (line.part_alternatives ?? []).map((alt) => {
    const catalog = parts.find(
      (p) => p.part_number.toUpperCase() === alt.part_number.toUpperCase(),
    );
    const price = catalog?.list_price ?? listPrice(alt.part_number) ?? 0;
    return {
      part_number: alt.part_number,
      label: alt.label,
      price,
      description:
        catalog && "description" in catalog
          ? (catalog as { description?: string }).description
          : undefined,
    };
  });

  const skus = options.map((o) => o.part_number).join(" or ");

  return (
    <div
      data-testid="confidence-banner"
      className="rounded-xl border border-[var(--color-gold)] bg-[var(--color-gold-soft)] px-4 py-3 text-sm"
    >
      <p className="font-medium text-[var(--color-ink)]">
        Line {lineIndex + 1} part number is unclear: {skus}?
      </p>
      <p className="mt-1 text-[var(--color-muted)]">
        Pick the catalog match below. Totals update if the price differs.
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {options.map((opt) => (
          <button
            key={opt.part_number}
            type="button"
            data-testid={`confidence-pick-${opt.part_number}`}
            className="rounded-xl border border-[var(--color-line)] bg-white p-3 text-left shadow-sm transition hover:border-[var(--color-gold)]"
            onClick={() => onPick(opt.part_number, opt.price)}
          >
            <p className="font-mono-ui text-sm font-medium">{opt.part_number}</p>
            <p className="mt-1 text-xs text-[var(--color-muted)]">
              {opt.description ?? "Catalog steel cart"}
              {opt.label ? ` · ${opt.label}` : ""}
            </p>
            <p className="mt-2 font-mono-ui text-sm">{money(opt.price)} / EA</p>
          </button>
        ))}
      </div>
    </div>
  );
}