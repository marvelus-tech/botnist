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
import { writePlacesMsFromCards } from "@/lib/pipeline-receipt";
import { demoOperatorDisplayEmail } from "@/lib/demo-display-user";
import { confirmationEmailDraft } from "@/lib/email-drafts";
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
    finished_at?: string | null;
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

  const writePlacesMs = writePlacesMsFromCards(destCards);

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

      <div className="relative mx-auto mt-10 max-w-md">
        <div
          className="absolute bottom-6 left-[15px] top-4 w-0.5 -translate-x-1/2 bg-[#386448]/25"
          aria-hidden
        />
        <div className="relative flex flex-col items-stretch gap-0">
          <FlowStepCard done title="PO arrives">
            <p className="text-sm text-[var(--color-muted)]">
              Uploaded {pdfName} · 2 pages ·{" "}
              {demoOperatorDisplayEmail(order.buyer_email)}
            </p>
          </FlowStepCard>
          <div className="mx-[15px] h-5 w-0.5 -translate-x-1/2 bg-[#386448]/25" aria-hidden />

          <FlowStepCard done={Boolean(order.ai_read_ms)} title="AI reads the PO">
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
          </FlowStepCard>
          <div className="mx-[15px] h-5 w-0.5 -translate-x-1/2 bg-[#386448]/25" aria-hidden />

          <FlowStepCard done={Boolean(order.approved_at)} title="Operator checkpoint">
            <p className="text-sm text-[var(--color-muted)]">
              {order.approved_at
                ? `Approved by ${demoOperatorDisplayEmail(order.buyer_email)} · ${new Date(order.approved_at).toLocaleString()}`
                : "Waiting for review"}
            </p>
          </FlowStepCard>
        </div>
        <div className="mt-2 flex justify-start pl-[11px]">
          <span
            className="h-2.5 w-2.5 rounded-full border-2 border-[#386448]/40 bg-[var(--color-surface)]"
            aria-hidden
          />
        </div>
      </div>

      <DestinationBranch destCards={destCards} orderId={order.id} />

      {order.status === "done" || order.status === "failed" ? (
        <div className="mt-8 rounded-xl border border-dashed border-[var(--color-line)] bg-white/90 px-4 py-5">
          <p className="font-mono-ui text-[10px] uppercase tracking-widest text-[var(--color-muted)]">
            Order receipt
          </p>
          <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <p className="font-display shrink-0 text-xl text-[var(--color-ink)]">
              PO {order.po_number} → {soNumber}
            </p>
            <div className="grid flex-1 grid-cols-2 gap-4 sm:grid-cols-4">
              {uploadToApprove != null ? (
                <ReceiptMetric
                  value={`${uploadToApprove.toFixed(1)} s`}
                  caption="includes your review"
                  label="Upload → approved"
                />
              ) : null}
              {writePlacesMs != null ? (
                <ReceiptMetric
                  value={`${writePlacesMs} ms`}
                  caption="four destinations"
                  label="Writing the 4 places"
                />
              ) : null}
              <ReceiptMetric
                value={`${readSec} s`}
                caption="PDF → fields"
                label="AI read"
              />
              {costUsd != null ? (
                <ReceiptMetric
                  value={`$${costUsd.toFixed(4)}`}
                  caption="demo estimate"
                  label="AI cost"
                />
              ) : null}
            </div>
          </div>
          <button
            type="button"
            data-testid="open-outbox-inline"
            onClick={() => setOutboxOpen(true)}
            className="mt-4 text-left text-sm font-medium text-[var(--color-ink)] underline"
          >
            Confirmation email is in the Outbox. Open it
          </button>
          {outboxOpen ? (
            <OutboxInlineSnippet orderId={order.id} order={order} />
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function FlowStepCard({
  title,
  children,
  done,
}: {
  title: string;
  children: React.ReactNode;
  done?: boolean;
}) {
  return (
    <article className="relative rounded-xl border border-[var(--color-line)] bg-white p-4 pl-12 shadow-sm">
      <div className="absolute left-3 top-4">
        <CheckTile done={done} />
      </div>
      <h3 className="font-display text-lg">{title}</h3>
      <div className="mt-1">{children}</div>
    </article>
  );
}

function DestinationBranch({
  destCards,
  orderId,
}: {
  destCards: ReferenceDestinationCard[];
  orderId: string;
}) {
  return (
    <div className="relative mt-8 px-2 lg:px-4">
      <div
        className="absolute left-[12.5%] right-[12.5%] top-0 hidden h-0.5 bg-[#386448]/25 lg:block"
        aria-hidden
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {destCards.map((card) => (
          <div key={card.id} className="relative pt-5 lg:pt-6">
            <div
              className="absolute left-1/2 top-0 hidden h-5 w-0.5 -translate-x-1/2 bg-[#386448]/25 lg:block"
              aria-hidden
            />
            <DestinationCard card={card} orderId={orderId} />
          </div>
        ))}
      </div>
    </div>
  );
}

function ReceiptMetric({
  label,
  value,
  caption,
}: {
  label: string;
  value: string;
  caption: string;
}) {
  return (
    <div className="min-w-0">
      <p className="font-mono-ui text-[10px] uppercase tracking-wide text-[var(--color-muted)]">
        {label}
      </p>
      <p className="font-mono-ui mt-1 text-xl text-[var(--color-ink)]">{value}</p>
      <p className="mt-0.5 text-[11px] text-[var(--color-muted)]">{caption}</p>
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
    ? "border-amber-500/55 bg-amber-50/90"
    : "border-[var(--color-line)] bg-white";

  return (
    <article className={`rounded-xl border p-4 shadow-sm ${border}`}>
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

type OutboxPayload = {
  to: string | null;
  subject: string | null;
  body: string | null;
  status: string | null;
};

function OutboxInlineSnippet({
  orderId,
  order,
}: {
  orderId: string;
  order: PurchaseOrderRow;
}) {
  const [mail, setMail] = useState<OutboxPayload | null>(null);

  useEffect(() => {
    void fetch(`/api/demo/outbox-for-order?orderId=${orderId}`)
      .then((r) => r.json())
      .then((j: OutboxPayload) => setMail(j))
      .catch(() => setMail(null));
  }, [orderId]);

  const extracted = (order.approved_json ?? order.extracted_json) as ExtractedPo | null;
  const fallbackBody = order.email_draft?.trim();
  const draft = extracted ? confirmationEmailDraft(extracted) : null;
  const display: OutboxPayload | null =
    mail ??
    (draft
      ? {
          to: draft.to,
          subject: draft.subject,
          body: fallbackBody || draft.body,
          status: order.status === "done" ? "Sent after approval" : "Draft",
        }
      : null);

  return (
    <div
      data-testid="outbox-inline"
      className="mt-4 rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] p-4 text-left text-sm"
    >
      {display ? (
        <dl className="space-y-2 font-mono-ui text-[11px]">
          <div>
            <dt className="text-[var(--color-muted)]">To</dt>
            <dd className="text-[var(--color-ink)]">{display.to ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-[var(--color-muted)]">Subject</dt>
            <dd className="text-[var(--color-ink)]">{display.subject ?? "—"}</dd>
          </div>
          {display.status ? (
            <div>
              <dt className="text-[var(--color-muted)]">Status</dt>
              <dd className="text-[var(--color-success)]">{display.status}</dd>
            </div>
          ) : null}
          <div className="pt-2">
            <dt className="mb-1 text-[var(--color-muted)]">Body</dt>
            <dd className="max-h-48 overflow-y-auto whitespace-pre-wrap rounded-md border border-[var(--color-line)] bg-white p-3 font-serif text-xs leading-relaxed text-[var(--color-ink)]">
              {display.body ?? "No message on file for this order."}
            </dd>
          </div>
          {extracted && display.body?.includes(extracted.po_number) === false ? (
            <p className="text-[10px] text-[var(--color-muted)]">
              PO {extracted.po_number} · {extracted.ship_to} · ship{" "}
              {extracted.requested_ship_date} · {money(extracted.total)}
            </p>
          ) : null}
        </dl>
      ) : (
        <p className="font-mono-ui text-[10px] text-[var(--color-muted)]">
          Loading…
        </p>
      )}
    </div>
  );
}