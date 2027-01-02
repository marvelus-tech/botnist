"use client";

import Link from "next/link";
import type { PurchaseOrderRow, ValidationChip } from "@/lib/types";
import { CheckPillsRow } from "@/components/review/CheckPillsRow";
import { WriteDestinationsPanel } from "@/components/WriteDestinationsPanel";
import { buildWriteDestinations } from "@/lib/write-destinations";
import { demoOperatorDisplayEmail } from "@/lib/demo-display-user";
import { money } from "@/lib/po-totals";

export function DemoPipelineFlow({
  order,
  logs,
  chips,
}: {
  order: PurchaseOrderRow;
  logs: {
    step: string;
    message: string | null;
    started_at: string;
    status?: string | null;
  }[];
  chips: ValidationChip[];
}) {
  const destinations = buildWriteDestinations(logs, order.status);
  const uploadToApprove =
    order.uploaded_at && order.approved_at
      ? new Date(order.approved_at).getTime() -
        new Date(order.uploaded_at).getTime()
      : null;
  const writeMs =
    order.approved_at && order.completed_at
      ? new Date(order.completed_at).getTime() -
        new Date(order.approved_at).getTime()
      : null;

  const destLinks: Record<string, string> = {
    erp: "/erp",
    crm: "/crm",
    folder: order.customer_id
      ? `/customers/${order.customer_id}/folder`
      : "/folders",
    log: "/order-log",
    email: "/outbox",
  };

  return (
    <div className="space-y-5">
      <Step title="PO arrives" done>
        <p className="text-sm">
          File on order · pages from PDF · uploaded{" "}
          {new Date(order.uploaded_at).toLocaleString()}
        </p>
      </Step>
      <Step title="AI reads the PO" done={Boolean(order.ai_read_ms)}>
        <p className="text-sm">
          {order.ai_read_ms != null
            ? `Read complete in ${order.ai_read_ms}ms`
            : "Reading…"}
        </p>
        {chips.length ? (
          <div className="mt-2">
            <CheckPillsRow chips={chips} />
          </div>
        ) : null}
      </Step>
      <Step title="Operator checkpoint" done={Boolean(order.approved_at)}>
        <p className="text-sm">
          {order.approved_at
            ? `Approved by ${demoOperatorDisplayEmail(order.buyer_email)} at ${new Date(order.approved_at).toLocaleString()}`
            : "Waiting for review"}
        </p>
      </Step>
      <WriteDestinationsPanel
        rows={destinations.map((r) => ({
          ...r,
          detail:
            r.status === "posted" && order.ai_read_ms
              ? `${r.detail} · filed`
              : r.detail,
        }))}
        orderId={order.id}
        demoMode
      />
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {destinations.map((d) => (
          <li
            key={d.id}
            className="rounded-xl border border-[var(--color-line)] bg-white px-4 py-3 text-sm"
          >
            <p className="font-medium">{d.label}</p>
            <p className="text-xs text-[var(--color-muted)]">{d.detail}</p>
            <p className="mt-1 font-mono-ui text-[10px] uppercase text-[var(--color-muted)]">
              {d.status}
            </p>
            {destLinks[d.id] ? (
              <Link href={destLinks[d.id]} className="mt-2 inline-block text-xs underline">
                Open in {d.label.split(" ")[0]}
              </Link>
            ) : null}
          </li>
        ))}
      </ul>
      {order.status === "done" ? (
        <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-5 font-mono-ui text-sm">
          <p className="font-display text-lg text-[var(--color-ink)]">Order receipt</p>
          <ul className="mt-3 space-y-1 text-[var(--color-muted)]">
            {uploadToApprove != null ? (
              <li>Upload → approve: {Math.round(uploadToApprove / 1000)}s</li>
            ) : null}
            {writeMs != null ? <li>Write pass: {writeMs}ms</li> : null}
            <li>AI read: {order.ai_read_ms ?? "n/a"}ms</li>
            <li>Order total: {order.total != null ? money(order.total) : "n/a"}</li>
          </ul>
          <Link href="/outbox" className="mt-4 inline-block font-medium underline">
            Confirmation email is in the Outbox. Open it
          </Link>
        </div>
      ) : null}
    </div>
  );
}

function Step({
  title,
  children,
  done,
}: {
  title: string;
  children: React.ReactNode;
  done?: boolean;
}) {
  return (
    <section className="rounded-2xl border border-[var(--color-line)] bg-white p-5">
      <div className="flex items-baseline gap-2">
        <h3 className="font-display text-xl">{title}</h3>
        {done ? (
          <span className="font-mono-ui text-xs text-[var(--color-success)]">✓</span>
        ) : null}
      </div>
      <div className="mt-2">{children}</div>
    </section>
  );
}
