"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { SHIPPING_DEMO_STORAGE_KEY } from "@/lib/shipping-demo/constants";
import { formatDemoDateTime } from "@/lib/shipping-demo/dates";
import { buildInitialShippingDemoState } from "@/lib/shipping-demo/fixtures";
import type { OutboxEmail, ShippingDemoState } from "@/lib/shipping-demo/types";

export function ShippingOutboxShell() {
  const [state, setState] = useState<ShippingDemoState>(() => buildInitialShippingDemoState());
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem(SHIPPING_DEMO_STORAGE_KEY);
    if (raw) {
      try {
        setState(JSON.parse(raw) as ShippingDemoState);
      } catch {
        /* default */
      }
    }
  }, []);

  const outbox = state.outbox;
  const selected = useMemo(
    () => outbox.find((e) => e.id === selectedId) ?? outbox[outbox.length - 1] ?? null,
    [outbox, selectedId],
  );

  useEffect(() => {
    if (outbox.length && !selectedId) setSelectedId(outbox[outbox.length - 1]!.id);
  }, [outbox, selectedId]);

  return (
    <div className="shipping-demo-shell mx-auto max-w-[1400px] px-6 py-8" data-testid="shipping-outbox-page">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
            Demo 3 · Shipping quotes
          </p>
          <h1 className="font-display text-3xl text-[var(--color-ink)]">Outbox</h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Every email a person approved. In this demo they stay here; nothing goes over the network.
          </p>
        </div>
        <Link
          href="/shipping-quotes"
          className="demo-cta-secondary rounded-lg px-4 py-2 text-sm"
        >
          ← Ready to ship
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(280px,360px)_1fr]">
        <ul className="divide-y divide-[var(--color-border)] rounded-xl border border-[var(--color-border)] bg-white">
          {outbox.length === 0 ? (
            <li className="p-4 text-sm text-[var(--color-muted)]">No approved emails yet.</li>
          ) : (
            outbox.map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(e.id)}
                  className={`w-full px-4 py-3 text-left text-sm hover:bg-[var(--color-surface-soft)] ${
                    selected?.id === e.id ? "bg-[var(--color-surface-soft)]" : ""
                  }`}
                  data-testid={`shipping-outbox-row-${e.id}`}
                >
                  <div className="font-medium text-[var(--color-ink)]">{e.subject}</div>
                  <div className="text-xs text-[var(--color-muted)]">{e.to}</div>
                </button>
              </li>
            ))
          )}
        </ul>

        {selected ? (
          <div
            className="demo-focus-panel rounded-xl border border-[var(--color-border)] bg-white p-6"
            data-testid="shipping-outbox-detail"
          >
            <dl className="space-y-2 text-sm">
              <div>
                <dt className="text-[var(--color-muted)]">To</dt>
                <dd>{selected.to}</dd>
              </div>
              <div>
                <dt className="text-[var(--color-muted)]">Subject</dt>
                <dd>{selected.subject}</dd>
              </div>
              <div>
                <dt className="text-[var(--color-muted)]">Approved by</dt>
                <dd>
                  {selected.approvedBy} · {formatDemoDateTime(selected.approvedAtIso)}
                </dd>
              </div>
            </dl>
            <div
              className="mt-4 rounded-lg bg-[var(--color-surface-soft)] p-4"
              data-testid="shipping-outbox-body"
            >
              {selected.bodyHtml ? (
                <div dangerouslySetInnerHTML={{ __html: selected.bodyHtml }} />
              ) : (
                <p className="shipping-email-body whitespace-pre-wrap text-sm">{selected.bodyPlain}</p>
              )}
            </div>
          </div>
        ) : (
          <OutboxPlaceholder />
        )}
      </div>
    </div>
  );
}

function OutboxPlaceholder() {
  return (
    <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-[var(--color-border)] text-sm text-[var(--color-muted)]">
      Select an approved email
    </div>
  );
}