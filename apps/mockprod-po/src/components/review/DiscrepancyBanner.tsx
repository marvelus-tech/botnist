import { money } from "@/lib/po-totals";

export function DiscrepancyBanner({
  delta,
  computedTotal,
  onFix,
}: {
  delta: number;
  computedTotal: number;
  onFix: () => void;
}) {
  const abs = Math.abs(delta);
  return (
    <div className="rounded-xl border border-[var(--color-error)] bg-[var(--color-error-soft)] px-4 py-3 text-sm">
      <p className="font-medium text-[var(--color-error)]">
        The total is off by {money(abs)}.
      </p>
      <p className="mt-1 text-[var(--color-muted)]">
        Lines, tax, and freight add up to {money(computedTotal)}. Approve stays off until
        totals match.
      </p>
      <button
        type="button"
        onClick={onFix}
        className="mt-2 rounded-lg border border-[var(--color-ink)] bg-white px-3 py-1.5 text-sm font-medium hover:bg-[var(--color-paper)]"
      >
        Use {money(computedTotal)}
      </button>
    </div>
  );
}