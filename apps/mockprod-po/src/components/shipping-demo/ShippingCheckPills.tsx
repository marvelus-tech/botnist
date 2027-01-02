import type { ValidationChipLite } from "@/lib/shipping-demo/types";

/** Compact single-row check pills for carrier drafts. */
export function ShippingCheckPills({ chips }: { chips: ValidationChipLite[] }) {
  return (
    <div
      className="flex flex-nowrap items-center gap-1.5 overflow-x-auto"
      data-testid="shipping-check-pills"
    >
      {chips.map((chip) => {
        const icon =
          chip.status === "pass" ? "✓" : chip.status === "warn" ? "!" : "×";
        const cls =
          chip.status === "pass"
            ? "border-[var(--color-success)]/30 bg-[var(--color-success-soft)] text-[var(--color-success)]"
            : chip.status === "warn"
              ? "border-[var(--color-gold)]/40 bg-[var(--color-gold-soft)] text-[var(--color-ink)]"
              : "border-[var(--color-error)]/40 bg-[var(--color-error-soft)] text-[var(--color-error)]";
        return (
          <span
            key={chip.id}
            title={chip.detail}
            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 font-mono-ui text-[10px] leading-none ${cls}`}
          >
            <span aria-hidden>{icon}</span>
            {chip.label}
          </span>
        );
      })}
    </div>
  );
}