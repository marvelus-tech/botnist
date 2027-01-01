import { money } from "@/lib/po-totals";

export function ReviewStickyFooter({
  lineCount,
  totalLabel,
  onCancel,
  onApprove,
  approveDisabled,
  approveLabel,
  busy,
}: {
  lineCount: number;
  totalLabel: string;
  onCancel: () => void;
  onApprove: () => void;
  approveDisabled: boolean;
  approveLabel: string;
  busy: boolean;
}) {
  return (
    <footer className="sticky bottom-0 z-20 -mx-2 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)]/95 px-4 py-3 shadow-lg backdrop-blur">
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