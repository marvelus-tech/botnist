import type { ValidationChipLite } from "@/lib/vendor-demo/types";

export function VendorCheckPills({ chips }: { chips: ValidationChipLite[] }) {
  return (
    <div className="flex flex-wrap gap-2" data-testid="vendor-check-pills">
      {chips.map((chip) => (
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
          {chip.label}
        </span>
      ))}
    </div>
  );
}