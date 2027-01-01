import { money } from "@/lib/po-totals";

export function ReviewStickyFooter({
  lineCount,
  totalLabel,
  onCancel,
  onApprove,
  approveDisabled,
  approveLabel,
  busy,
  elevated = false,
}: {
  lineCount: number;
  totalLabel: string;
  onCancel: () => void;
  onApprove: () => void;
  approveDisabled: boolean;
  approveLabel: string;
  busy: boolean;
  elevated?: boolean;
}) {
  return (
    <footer
      className={`demo-review-footer pointer-events-none fixed inset-x-0 bottom-0 ${
        elevated ? "z-[70]" : "z-40"
      }`}
    >
      <div
        className="pointer-events-auto mx-auto flex max-w-[var(--max-content)] flex-wrap items-center justify-between gap-3 border-t border-[var(--color-line)] bg-[var(--color-paper)]/97 px-[var(--space-page)] py-3 shadow-[0_-12px_40px_-20px_rgba(10,10,10,0.35)] backdrop-blur"
        style={{ maxWidth: "var(--max-content)" }}
      >
        <span className="font-mono-ui text-sm">
          {lineCount} lines · {totalLabel}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-[var(--color-line)] bg-white px-4 py-2 text-sm"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={approveDisabled || busy}
            onClick={onApprove}
            className="demo-cta rounded-lg px-5 py-2 text-sm font-medium disabled:opacity-50"
          >
            {busy ? "Filing…" : approveLabel}
          </button>
        </div>
      </div>
    </footer>
  );
}

export function footerTotalDisplay(
  formTotal: number,
  erpTotal: number,
  mismatch: boolean,
) {
  if (mismatch) {
    return `${money(formTotal)} (PO) · ERP will post ${money(erpTotal)}`;
  }
  return money(formTotal);
}