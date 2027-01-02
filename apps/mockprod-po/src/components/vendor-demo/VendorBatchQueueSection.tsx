"use client";

import { useMemo, useState } from "react";
import {
  batchExceptionCount,
  batchReadyCount,
} from "@/lib/vendor-demo/batch-queue";
import { vendorById } from "@/lib/vendor-demo/vendors";
import type { BatchPoDraft } from "@/lib/vendor-demo/types";
import { OrderEmailPreview } from "@/components/vendor-demo/OrderEmailPreview";
import { SupplierPoPreview } from "@/components/vendor-demo/SupplierPoPreview";

export function VendorBatchQueueSection({
  queue,
  selectedId,
  onSelectRow,
  onApproveRow,
  onBulkApprove,
}: {
  queue: BatchPoDraft[];
  selectedId: string | null;
  onSelectRow: (id: string) => void;
  onApproveRow: (id: string) => void;
  onBulkApprove: () => void;
}) {
  const [bulkPreviewOpen, setBulkPreviewOpen] = useState(false);
  const selected = queue.find((b) => b.id === selectedId) ?? queue[0] ?? null;
  const ready = batchReadyCount(queue);
  const exceptions = batchExceptionCount(queue);

  const bulkList = useMemo(
    () => queue.filter((b) => b.checksPass && !b.approved),
    [queue],
  );

  return (
    <section
      className="rounded-2xl border border-[var(--color-gold)] bg-white p-6"
      data-testid="vendor-batch-queue"
    >
      <h2 className="font-display text-2xl">Batch supplier PO review</h2>
      <p className="mt-1 text-sm text-[var(--color-muted)]">
        {ready} ready · {exceptions} exceptions · {queue.length} total
      </p>
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)]">
        <ul className="max-h-80 space-y-1 overflow-y-auto" data-testid="vendor-batch-list">
          {queue.map((b) => (
            <li key={b.id}>
              <button
                type="button"
                data-testid={`vendor-batch-row-${b.poNumber}`}
                onClick={() => onSelectRow(b.id)}
                className={`w-full rounded-lg border px-3 py-2 text-left text-sm ${
                  b.id === selected?.id ? "ring-2 ring-[var(--color-gold)]" : ""
                } ${
                  b.checksPass
                    ? "border-[var(--color-line)]"
                    : "border-[var(--color-error)] bg-[var(--color-error-soft)]/30"
                }`}
              >
                <span className="font-medium">{b.vendorName}</span> · {b.poNumber}
                <p className="text-xs text-[var(--color-muted)]">{b.lineSummary}</p>
                {!b.attachmentOk ? (
                  <p className="text-xs text-[var(--color-error)]">{b.exceptionReason}</p>
                ) : null}
                {b.approved ? (
                  <p className="text-xs text-[var(--color-success)]">Approved</p>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
        {selected ? (
          <div className="space-y-4" data-testid="vendor-batch-detail">
            <SupplierPoPreview draft={selected} />
            <OrderEmailPreview
              subject={selected.emailSubject}
              bodyPreview={selected.emailBody}
              attachmentName={`Oakmere-${selected.poNumber}-${vendorById(selected.vendorId).name.split(" ")[0]}.pdf`}
              toEmail={vendorById(selected.vendorId).contactEmail}
            />
            {!selected.checksPass ? (
              <button
                type="button"
                className="demo-cta rounded-lg px-4 py-2 text-sm"
                data-testid="vendor-batch-approve-row"
                onClick={() => onApproveRow(selected.id)}
              >
                Fix attachment & approve {selected.poNumber}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          className="rounded-lg border border-[var(--color-line)] px-4 py-2 text-sm"
          data-testid="vendor-batch-bulk-preview"
          onClick={() => setBulkPreviewOpen((v) => !v)}
        >
          {bulkPreviewOpen ? "Hide" : "Preview"} bulk approval ({ready} POs)
        </button>
        <button
          type="button"
          className="demo-cta rounded-lg px-4 py-2 text-sm"
          data-testid="vendor-batch-approve-clean"
          onClick={onBulkApprove}
        >
          Approve {ready} without exceptions
        </button>
      </div>
      {bulkPreviewOpen ? (
        <ul
          className="mt-3 rounded-lg border border-[var(--color-line)] bg-[var(--color-paper)] p-3 text-xs"
          data-testid="vendor-batch-bulk-list"
        >
          {bulkList.map((b) => (
            <li key={b.id}>
              {b.poNumber} · {b.vendorName} · {b.lineSummary}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}