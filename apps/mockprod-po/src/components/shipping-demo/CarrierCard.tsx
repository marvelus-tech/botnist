"use client";

import { useState } from "react";
import { ShippingCheckPills } from "@/components/shipping-demo/ShippingCheckPills";
import { formatRateUsd } from "@/lib/shipping-demo/email-bodies";
import { formatDemoDate } from "@/lib/shipping-demo/dates";
import type { CarrierDraft } from "@/lib/shipping-demo/types";

export function CarrierCard({
  draft,
  onClarifyTransit,
}: {
  draft: CarrierDraft;
  onClarifyTransit?: () => void;
}) {
  const [showSent, setShowSent] = useState(false);
  const hasReply =
    draft.sendStatus === "replied" ||
    draft.sendStatus === "declined" ||
    draft.sendStatus === "quiet";
  const showDraft = draft.sendStatus === "draft" || (hasReply && showSent);

  return (
    <article
      className="flex flex-col rounded-xl border border-[var(--color-border)] bg-white p-4"
      data-testid={`shipping-draft-${draft.carrierId}`}
    >
      <div className="mb-2">
        <div className="font-medium">{draft.carrierName}</div>
        <div className="text-xs text-[var(--color-muted)]">{draft.contactName}</div>
      </div>

      {hasReply && draft.reply ? (
        <div className="mb-3" data-testid={`shipping-track-${draft.carrierId}`}>
          <p className="font-mono-ui text-[10px] uppercase tracking-wide text-[var(--color-muted)]">
            {draft.sendStatus === "declined" ? "Declined" : "Replied"}
          </p>
          <blockquote className="mt-1 border-l-2 border-[var(--color-gold)] pl-2 text-sm italic text-[var(--color-ink)]">
            {draft.reply.quoteText ?? draft.reply.declinedReason}
          </blockquote>
          {draft.reply.rateUsd != null && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              <ReplyChip label={`Rate ${formatRateUsd(draft.reply.rateUsd)}`} tone="neutral" />
              {draft.reply.transitDays != null ? (
                <ReplyChip label={`${draft.reply.transitDays}d transit`} tone="neutral" />
              ) : (
                <ReplyChip label="Transit TBD" tone="warn" />
              )}
              <ReplyChip
                label={`Pickup ${formatDemoDate(draft.reply.pickupChangedTo ?? draft.reply.pickupDate)}`}
                tone="neutral"
              />
            </div>
          )}
          <button
            type="button"
            className="mt-2 text-xs text-[var(--color-muted)] underline"
            onClick={() => setShowSent((v) => !v)}
          >
            {showSent ? "Hide sent request" : "View sent request"}
          </button>
        </div>
      ) : draft.sendStatus !== "draft" ? (
        <p
          className="mb-2 font-mono-ui text-xs text-[var(--color-muted)]"
          data-testid={`shipping-track-${draft.carrierId}`}
        >
          {draft.sendStatus === "sent" ? "Sent" : "Waiting"}
        </p>
      ) : (
        <button type="button" className="mb-2 self-start text-xs text-[var(--color-muted)] underline">
          Edit
        </button>
      )}

      {showDraft && (
        <>
          <p className="font-mono-ui text-xs text-[var(--color-muted)]">{draft.subject}</p>
          <div
            className="mt-2 flex-1 text-sm leading-relaxed"
            dangerouslySetInnerHTML={{ __html: draft.bodyHtml }}
          />
          <div className="mt-3">
            <ShippingCheckPills chips={draft.chips} />
          </div>
        </>
      )}

      {draft.sendStatus === "draft" && (
        <div className="mt-3">
          <ShippingCheckPills chips={draft.chips} />
        </div>
      )}

      {draft.reply?.missingTransit && !draft.clarifyingDraftApproved && onClarifyTransit && (
        <button
          type="button"
          className="demo-cta-secondary mt-3 rounded-lg px-3 py-2 text-xs"
          onClick={onClarifyTransit}
          data-testid="shipping-clarify-transit"
        >
          Approve clarifying reply
        </button>
      )}
    </article>
  );
}

function ReplyChip({
  label,
  tone,
}: {
  label: string;
  tone: "neutral" | "warn";
}) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 font-mono-ui text-[10px] ${
        tone === "warn"
          ? "bg-[var(--color-gold-soft)] text-[var(--color-ink)]"
          : "bg-[var(--color-surface-soft)] text-[var(--color-ink)]"
      }`}
    >
      {label}
    </span>
  );
}