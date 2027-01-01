import type { ValidationChip } from "@/lib/types";

import { REVIEW_CHECK_PILL_IDS } from "@/lib/review-check-pills";

const LABELS: Record<string, string> = {
  MATH: "Totals",
  PART: "Part numbers",
  PRICE: "Prices",
  CUSTOMER: "New or known customer",
  SHIP_DATE: "Ship date",
  SHIP_TO: "Ship-to",
  DUPLICATE: "Duplicate PO",
  CONFIDENCE: "Confidence",
};

export function CheckPillsRow({ chips }: { chips: ValidationChip[] }) {
  const byId = new Map(chips.map((c) => [c.id, c]));
  const row = REVIEW_CHECK_PILL_IDS.map((id) => byId.get(id)).filter(
    Boolean,
  ) as ValidationChip[];

  return (
    <div className="flex flex-wrap gap-2" data-testid="review-check-pills">
      {row.map((chip) => (
        <span
          key={chip.id}
          title={chip.detail}
          className={`rounded-full px-3 py-1 font-mono-ui text-xs ${
            chip.status === "pass"
              ? "bg-[var(--color-success-soft)] text-[var(--color-success)]"
              : chip.status === "warn"
                ? "bg-[var(--color-gold-soft)] text-[var(--color-ink)]"
                : "bg-[var(--color-error-soft)] text-[var(--color-error)]"
          }`}
        >
          {LABELS[chip.id] ?? chip.label}
        </span>
      ))}
    </div>
  );
}