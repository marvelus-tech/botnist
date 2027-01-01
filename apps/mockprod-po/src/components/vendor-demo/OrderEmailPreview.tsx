import type { OrderEmailDraft } from "@/lib/vendor-demo/types";

export function OrderEmailPreview({
  subject,
  bodyPreview,
  attachmentName,
  toEmail,
}: OrderEmailDraft) {
  return (
    <article
      data-testid="order-email-preview"
      className="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] p-4 text-sm"
    >
      <p className="font-mono-ui text-[10px] uppercase text-[var(--color-muted)]">
        Order email (thread)
      </p>
      <p className="mt-2 text-xs">
        <span className="text-[var(--color-muted)]">To </span>
        {toEmail}
      </p>
      <p className="mt-1 font-medium">{subject}</p>
      <p className="mt-2 whitespace-pre-wrap text-[var(--color-ink)]">{bodyPreview}</p>
      <p className="mt-3 font-mono-ui text-xs text-[var(--color-muted)]">
        Attachment: {attachmentName}
      </p>
    </article>
  );
}