"use client";

import Link from "next/link";
import { useState } from "react";

export type DuplicateContext = {
  existingOrderId: string;
  poNumber: string;
  customerName: string;
  salesOrderNumber: string;
  enteredAt: string | null;
};

export function DuplicateBanner({
  context,
  overridden,
  overrideReason = "",
  onOverride,
}: {
  context: DuplicateContext;
  overridden: boolean;
  overrideReason?: string;
  onOverride: (reason: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(overrideReason);

  if (overridden) {
    return (
      <div
        data-testid="duplicate-banner"
        className="rounded-xl border border-[var(--color-success)] bg-[var(--color-success-soft)] px-4 py-3 text-sm"
      >
        <p className="font-medium text-[var(--color-success)]">
          Duplicate override noted
        </p>
        <p className="mt-1 text-[var(--color-muted)]">
          {overrideReason || "Approved as not a duplicate."}
        </p>
      </div>
    );
  }

  const entered = context.enteredAt
    ? new Date(context.enteredAt).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "earlier";

  return (
    <div
      data-testid="duplicate-banner"
      className="rounded-xl border border-[var(--color-error)] bg-[var(--color-error-soft)] px-4 py-3 text-sm"
    >
      <p className="font-medium text-[var(--color-error)]">
        PO {context.poNumber} from {context.customerName} is already in the ERP
        as {context.salesOrderNumber} (entered {entered}).
      </p>
      <p className="mt-1 text-[var(--color-muted)]">
        Approve stays off until you view the existing order or confirm this is
        not a duplicate.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link
          href={`/?order=${context.existingOrderId}`}
          className="rounded-lg border border-[var(--color-ink)] bg-white px-3 py-1.5 text-sm font-medium hover:bg-[var(--color-paper)]"
        >
          View existing order
        </Link>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg border border-[var(--color-line)] bg-white px-3 py-1.5 text-sm font-medium hover:bg-[var(--color-paper)]"
        >
          Not a duplicate, approve anyway
        </button>
      </div>
      {open ? (
        <div className="mt-3 space-y-2">
          <label className="block text-xs text-[var(--color-muted)]">
            Reason (logged with approval)
            <textarea
              className="field-input mt-1 min-h-[64px] w-full text-sm"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Revision 2 — added line item 3"
            />
          </label>
          <button
            type="button"
            disabled={!reason.trim()}
            onClick={() => {
              onOverride(reason.trim());
              setOpen(false);
            }}
            className="demo-cta rounded-lg px-3 py-1.5 text-sm font-medium disabled:opacity-50"
          >
            Confirm and enable Approve
          </button>
        </div>
      ) : null}
    </div>
  );
}