"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { PurchaseOrderRow, ValidationChip, ExtractedPo } from "@/lib/types";
import { CheckPillsRow } from "@/components/review/CheckPillsRow";
import { CheckTile } from "@/components/customer-pos/CheckTile";
import {
  buildReferenceDestinationCards,
  type ReferenceDestinationCard,
} from "@/lib/reference-destinations";
import { demoOperatorDisplayEmail } from "@/lib/demo-display-user";
import { money } from "@/lib/po-totals";

export function ReferencePipelineView({
  order,
  logs,
  chips,
  costUsd,
}: {
  order: PurchaseOrderRow;
  logs: {
    step: string;
    message: string | null;
    started_at: string;
    status?: string | null;
  }[];
  chips: ValidationChip[];
  costUsd?: number | null;
}) {
  const [outboxOpen, setOutboxOpen] = useState(false);
  const extracted = (order.approved_json ?? order.extracted_json) as ExtractedPo | null;
  const lineCount = extracted?.lines?.length ?? 0;
  const destCards = buildReferenceDestinationCards(order, logs);
  const allPosted = order.status === "done";
  const anyFailed = destCards.some((c) => c.status === "failed");

  const uploadToApprove =
    order.uploaded_at && order.approved_at
      ? (new Date(order.approved_at).getTime() -
          new Date(order.uploaded_at).getTime()) /
        1000
      : null;
  const writeMs =
    order.approved_at && order.completed_at
      ? new Date(order.completed_at).getTime() -
        new Date(order.approved_at).getTime()
      : null;

  const readSec =
    order.ai_read_ms != null ? (order.ai_read_ms / 1000).toFixed(1) : "—";

  const pdfName = order.pdf_storage_path
    ? order.pdf_storage_path.split("/").pop()
    : `PO-${order.po_number ?? "upload"}.pdf`;

  const soNumber =
    logs
      .find((l) => l.step === "write_erp" && l.status === "complete")
      ?.message?.match(/SO-[\w-]+/)?.[0] ?? `SO-${order.po_number ?? "—"}`;

  return (
    <section
      data-testid="reference-pipeline"
      className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-6 shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--color-line)] pb-4">
        <div>
          <p className="font-mono-ui text-[10px] uppercase tracking-wide text-[var(--color-muted)]">
            This order
          </p>
          <p className="font-display mt-1 text-2xl">
            PO {order.po_number ?? "—"} ·{" "}
            {extracted?.customer_name ?? "Customer"} ·{" "}
            {money(order.total ?? extracted?.total ?? 0)}
          </p>
        </div>
        {allPosted ? (
          <span
            data-testid="pipeline-done-pill"
            className="rounded-full border border-[var(--color-success)] bg-[var(--color-success-soft)] px-3 py-1 font-mono-ui text-xs text-[var(--color-success)]"
          >
            Done · in all 4 places
          </span>
        ) : anyFailed ? (
          <span className="rounded-full border border-[var(--color-error)] bg-[var(--color-error-soft)] px-3 py-1 font-mono-ui text-xs text-[var(--color-error)]">
            Held — retry needed
          </span>
        ) : null}
      </div>

      <div className="mx-auto mt-8 max-w-lg">
        <FlowStep done title="PO arrives">
          <p className="text-sm text-[var(--color-muted)]">
            Uploaded {pdfName} · 2 pages ·{" "}
            {demoOperatorDisplayEmail(order.buyer_email)}
          </p>
        </FlowStep>

        <FlowStep done={Boolean(order.ai_read_ms)} title="AI reads the PO" connect>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-[var(--color-muted)]">
                {lineCount} lines · total · ship date
              </p>
              {chips.length ? (
                <div className="mt-2">
                  <CheckPillsRow chips={chips} />
                </div>
              ) : null}
            </div>
            {order.ai_read_ms != null ? (
              <span className="shrink-0 font-mono-ui text-sm text-[var(--color-muted)]">
                {readSec} s
              </span>
            ) : null}
          </div>
        </FlowStep>

        <FlowStep done={Boolean(order.approved_at)} title="Operator checkpoint" connect={false}>
          <p className="text-sm text-[var(--color-muted)]">
            {order.approved_at
              ? `Approved by ${demoOperatorDisplayEmail(order.buyer_email)} · ${new Date(order.approved_at).toLocaleString()}`
              : "Waiting for review"}
          </p>
        </FlowStep>
      </div>

      <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {destCards.map((card) => (
          <DestinationCard key={card.id} card={card} orderId={order.id} />
        ))}
      </div>

      {order.status === "done" || order.status === "failed" ? (
        <div className="mt-8 rounded-xl border border-dashed border-[var(--color-line)] bg-white/80 p-5 font-mono-ui text-xs">
          <p className="font-mono-ui text-[10px] uppercase tracking-widest text-[var(--color-muted)]">
            Order receipt
          </p>
          <p className="mt-2 text-sm text-[var(--color-ink)]">
            PO {order.po_number} → {soNumber}
          </p>
          <ul className="mt-2 space-y-1 text-[var(--color-muted)]">
            {uploadToApprove != null ? (
              <li>
                Upload to approved {uploadToApprove.toFixed(1)} s (includes the
                person&apos;s review)
              </li>
            ) : null}
            {writeMs != null ? <li>Writing the 4 places {writeMs} ms</li> : null}
            <li>AI read {readSec} s</li>
            {costUsd != null ? <li>AI cost ${costUsd.toFixed(4)}</li> : null}
          </ul>
          <button
            type="button"
            data-testid="open-outbox-inline"
            onClick={() => setOutboxOpen(true)}
            className="mt-3 text-left text-sm font-medium text-[var(--color-ink)] underline"
          >
            Confirmation email is in the Outbox. Open it
          </button>
          {outboxOpen ? <OutboxInlineSnippet orderId={order.id} /> : null}
        </div>
      ) : null}
    </section>
  );
}

function FlowStep({
  title,
  children,
  done,
  connect = true,
}: {
  title: string;
  children: React.ReactNode;
  done?: boolean;
  connect?: boolean;
}) {
  return (
    <div className="relative pb-8 pl-10">
      {connect ? (
        <div
          className="absolute bottom-0 left-[13px] top-8 w-px bg-[var(--color-line)]"
          aria-hidden
        />
      ) : null}
      <div className="absolute left-0 top-0">
        <CheckTile done={done} />
      </div>
      <h3 className="font-display text-lg">{title}</h3>
      <div className="mt-1">{children}</div>
    </div>
  );
}

function DestinationCard({
  card,
  orderId,
}: {
  card: ReferenceDestinationCard;
  orderId: string;
}) {
  const failed = card.status === "failed";
  const done = card.status === "posted";
  const pending = card.status === "pending";
  const border = failed
    ? "border-amber-500/50 bg-amber-50/80"
    : "border-[var(--color-line)] bg-white";

  return (
    <article className={`rounded-xl border p-4 ${border}`}>
      <div className="flex items-start justify-between gap-2">
        <span className="font-mono-ui text-[10px] uppercase text-[var(--color-muted)]">
          {card.stepLabel} {card.title}
        </span>
        {card.timingMs != null ? (
          <span className="font-mono-ui text-[10px] text-[var(--color-muted)]">
            {card.timingMs} ms
          </span>
        ) : null}
      </div>
      <div className="mt-3 flex gap-2">
        <CheckTile done={done} failed={failed} />
        <div className="min-w-0">
          <p className="font-medium">{card.title}</p>
          <p className="mt-0.5 text-xs text-[var(--color-muted)]">
            {pending ? "Waiting…" : card.resultLine}
          </p>
        </div>
      </div>
      {failed ? (
        <Link
          href={`/?order=${orderId}&review=1&retry=erp`}
          className="demo-cta mt-3 inline-block w-full rounded-lg py-2 text-center text-xs font-medium"
        >
          Retry safely
        </Link>
      ) : done ? (
        <Link
          href={card.openHref}
          className="mt-3 inline-block text-xs font-medium underline"
        >
          {card.openLabel}
        </Link>
      ) : null}
    </article>
  );
}

function OutboxInlineSnippet({ orderId }: { orderId: string }) {
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    void fetch(`/api/demo/outbox-for-order?orderId=${orderId}`)
      .then((r) => r.json())
      .then((j: { body?: string; subject?: string }) => {
        setText(
          j.subject
            ? `Subject: ${j.subject}\n\n${j.body ?? ""}`
            : j.body ?? "(No message yet)",
        );
      })
      .catch(() => setText("Open Outbox for the full message."));
  }, [orderId]);

  return (
    <div className="mt-4 rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] p-4 text-left">
      {text ? (
        <pre className="max-h-48 overflow-y-auto whitespace-pre-wrap font-mono-ui text-[11px]">
          {text}
        </pre>
      ) : (
        <p className="font-mono-ui text-[10px] text-[var(--color-muted)]">
          Loading…
        </p>
      )}
    </div>
  );
}