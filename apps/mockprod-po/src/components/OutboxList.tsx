"use client";

import { useState } from "react";

export function OutboxList({
  emails,
}: {
  emails: {
    id: string;
    to_address: string;
    demo_redirected_to: string | null;
    subject: string;
    body: string;
    sent_at: string | null;
  }[];
}) {
  const [openId, setOpenId] = useState<string | null>(emails[0]?.id ?? null);

  return (
    <div className="mt-8 space-y-3">
      {emails.map((e) => {
        const open = openId === e.id;
        return (
          <article
            key={e.id}
            className="rounded-2xl border border-[var(--color-line)] bg-white"
          >
            <button
              type="button"
              onClick={() => setOpenId(open ? null : e.id)}
              className="flex w-full items-start justify-between gap-4 p-5 text-left"
            >
              <div>
                <p className="font-mono-ui text-xs text-[var(--color-muted)]">
                  Intended: {e.to_address} → demo: {e.demo_redirected_to}
                </p>
                <h2 className="mt-1 font-medium">{e.subject}</h2>
              </div>
              <span className="font-mono-ui text-xs text-[var(--color-muted)]">
                {open ? "Close" : "Open"}
              </span>
            </button>
            {open ? (
              <div className="border-t border-[var(--color-line)] px-5 pb-5">
                <p className="mt-3 font-mono-ui text-[10px] uppercase text-[var(--color-muted)]">
                  Message body
                </p>
                <pre className="mt-2 max-h-[420px] overflow-y-auto whitespace-pre-wrap rounded-xl bg-[var(--color-surface)] p-4 font-mono-ui text-xs leading-relaxed">
                  {e.body}
                </pre>
              </div>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}