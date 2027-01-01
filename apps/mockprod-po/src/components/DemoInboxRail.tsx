"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DEMO_INBOX_ROWS,
  INBOX_RESET_EVENT,
  INBOX_STORAGE_KEY,
  UPLOADS_HOUR_KEY,
  type DemoInboxRow,
} from "@/lib/demo-inbox";

function loadProcessed(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = sessionStorage.getItem(INBOX_STORAGE_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

export function DemoInboxRail({
  onPresenterToggle,
  onOrderStarted,
}: {
  onPresenterToggle?: () => void;
  onOrderStarted?: (orderId: string) => void;
}) {
  const router = useRouter();
  const [processed, setProcessed] = useState<Set<string>>(new Set());
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      const initial = loadProcessed();
      for (const row of DEMO_INBOX_ROWS) {
        if (row.seedProcessed) initial.add(row.id);
      }
      setProcessed(initial);
    };
    sync();
    window.addEventListener(INBOX_RESET_EVENT, sync);
    return () => window.removeEventListener(INBOX_RESET_EVENT, sync);
  }, []);

  const markProcessed = useCallback((id: string) => {
    setProcessed((prev) => {
      const next = new Set(prev);
      next.add(id);
      sessionStorage.setItem(INBOX_STORAGE_KEY, JSON.stringify([...next]));
      return next;
    });
  }, []);

  async function processRow(row: DemoInboxRow) {
    setBusyId(row.id);
    try {
      const body = row.sampleId
        ? { sampleId: row.sampleId, scenario: "happy" }
        : { scenario: row.scenario };
      const res = await fetch("/api/demo/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = (await res.json()) as { id?: string; error?: string };
      if (!res.ok) throw new Error(json.error ?? "Could not start");
      const hour = sessionStorage.getItem(UPLOADS_HOUR_KEY);
      const count = hour ? Number(hour) : 0;
      sessionStorage.setItem(UPLOADS_HOUR_KEY, String(count + 1));
      markProcessed(row.id);
      if (onOrderStarted) {
        onOrderStarted(json.id!);
        return;
      }
      router.push(`/orders/${json.id}/review?demo=1`);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <aside className="demo-inbox-rail w-full shrink-0 lg:w-[min(380px,34vw)]">
      <p className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
        Incoming POs
      </p>
      <ul className="mt-3 max-h-[calc(100vh-12rem)] space-y-2 overflow-y-auto pr-1">
        {DEMO_INBOX_ROWS.map((row) => {
          const done = processed.has(row.id);
          return (
            <li
              key={row.id}
              className={`rounded-xl border p-3 text-sm ${
                done
                  ? "border-[var(--color-line)] bg-black/[0.03] opacity-55"
                  : "border-[var(--color-line)] bg-white shadow-sm"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-mono-ui text-[10px] text-[var(--color-muted)]">
                    {row.sender}
                  </p>
                  <p className="font-medium">
                    PO {row.poNumber} · {row.company}
                  </p>
                  <p className="mt-0.5 font-mono-ui text-xs">
                    {row.amount} · {row.timeAgo}
                  </p>
                  <p className="mt-1 truncate font-mono-ui text-[10px] text-[var(--color-muted)]">
                    {row.attachmentName}
                  </p>
                </div>
                {!done ? (
                  <button
                    type="button"
                    disabled={busyId !== null}
                    onClick={() => void processRow(row)}
                    className="demo-cta shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium"
                  >
                    {busyId === row.id ? "…" : "Process"}
                  </button>
                ) : (
                  <span className="font-mono-ui text-[10px] text-[var(--color-muted)]">
                    ✓ Processed
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {onPresenterToggle ? (
        <button
          type="button"
          onClick={onPresenterToggle}
          className="mt-4 text-xs text-[var(--color-muted)] underline"
        >
          Presenter mode (scenarios)
        </button>
      ) : null}
    </aside>
  );
}