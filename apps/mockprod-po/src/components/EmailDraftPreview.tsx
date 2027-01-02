"use client";

import type { EmailDraftFields } from "@/lib/email-drafts";

export function EmailDraftPreview({
  draft,
  editableBody,
  onBodyChange,
  sendsAfterApproval = true,
}: {
  draft: EmailDraftFields;
  editableBody?: string;
  onBodyChange?: (body: string) => void;
  sendsAfterApproval?: boolean;
}) {
  const body = editableBody ?? draft.body;

  return (
    <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-line)] px-4 py-2">
        <span className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
          Email preview
        </span>
        {sendsAfterApproval ? (
          <span className="rounded-full bg-[var(--color-gold-soft)] px-2 py-0.5 font-mono-ui text-[10px] uppercase">
            Sends only after approval
          </span>
        ) : (
          <span className="font-mono-ui text-[10px] text-[var(--color-muted)]">
            Draft for review — not sent
          </span>
        )}
      </div>
      <dl className="space-y-2 border-b border-[var(--color-line)] px-4 py-3 text-sm">
        <div className="grid grid-cols-[4rem_1fr] gap-2">
          <dt className="text-[var(--color-muted)]">To</dt>
          <dd className="font-mono-ui text-xs">{draft.to}</dd>
        </div>
        <div className="grid grid-cols-[4rem_1fr] gap-2">
          <dt className="text-[var(--color-muted)]">Subject</dt>
          <dd className="font-mono-ui text-xs">{draft.subject}</dd>
        </div>
      </dl>
      {onBodyChange ? (
        <textarea
          className="field-input min-h-[160px] rounded-none border-0 font-mono-ui text-sm"
          value={body}
          onChange={(e) => onBodyChange(e.target.value)}
        />
      ) : (
        <pre className="whitespace-pre-wrap px-4 py-3 font-mono-ui text-xs leading-relaxed">
          {body}
        </pre>
      )}
    </div>
  );
}