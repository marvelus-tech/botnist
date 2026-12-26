import type { ValidationChip } from "@/lib/types";

const styles: Record<ValidationChip["status"], string> = {
  pass: "bg-[var(--color-success-soft)] text-[var(--color-success)]",
  warn: "bg-[rgba(150,55,52,0.12)] text-[var(--color-error)] border border-dashed border-[var(--color-line)]",
  fail: "bg-[var(--color-error-soft)] text-[var(--color-error)]",
  pending: "bg-black/[0.04] text-[var(--color-muted)] border border-[var(--color-line)]",
};

export function ValidationChips({ chips }: { chips: ValidationChip[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {chips.map((chip) => (
        <div
          key={chip.id}
          className={`rounded-lg px-3 py-1.5 text-sm ${styles[chip.status]}`}
          title={chip.detail}
        >
          <span className="font-mono-ui text-xs">{chip.id}</span>
          <span className="mx-1.5">·</span>
          <span>{chip.label}</span>
        </div>
      ))}
    </div>
  );
}