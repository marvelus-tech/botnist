"use client";

import Link from "next/link";
import type { WriteDestinationRow } from "@/lib/write-destinations";

const styles: Record<WriteDestinationRow["status"], string> = {
  posted: "bg-[var(--color-success-soft)] text-[var(--color-success)]",
  pending: "bg-black/[0.05] text-[var(--color-muted)]",
  failed: "bg-[var(--color-error-soft)] text-[var(--color-error)]",
};

const labels: Record<WriteDestinationRow["status"], string> = {
  posted: "Posted",
  pending: "Pending",
  failed: "Failed",
};

export function WriteDestinationsPanel({
  rows,
  orderId,
  demoMode,
}: {
  rows: WriteDestinationRow[];
  orderId: string;
  demoMode?: boolean;
}) {
  const erpFailed = rows.find((r) => r.id === "erp")?.status === "failed";

  return (
    <section className="demo-focus-panel rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-5">
      <h2 className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
        Write results by destination
      </h2>
      <p className="mt-1 text-sm text-[var(--color-muted)]">
        Each system updates only after you approve. Failed destinations can be retried without
        duplicating prior posts.
      </p>
      <ul className="mt-4 space-y-2">
        {rows.map((row) => (
          <li
            key={row.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--color-line)] bg-white px-4 py-3"
          >
            <div>
              <p className="font-medium">{row.label}</p>
              <p className="text-xs text-[var(--color-muted)]">{row.detail}</p>
            </div>
            <span
              className={`rounded-lg px-3 py-1 font-mono-ui text-xs ${styles[row.status]}`}
            >
              {labels[row.status]}
            </span>
          </li>
        ))}
      </ul>
      {erpFailed && demoMode ? (
        <Link
          href={`/orders/${orderId}/review?demo=1`}
          className="demo-cta mt-4 inline-block rounded-lg px-4 py-2 text-sm font-medium"
        >
          Retry failed ERP write
        </Link>
      ) : null}
    </section>
  );
}