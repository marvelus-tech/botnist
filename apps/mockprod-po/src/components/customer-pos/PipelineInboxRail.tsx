"use client";

import { useMemo } from "react";
import { DemoInboxRail } from "@/components/DemoInboxRail";
import { DEMO_INBOX_ROWS, INBOX_STORAGE_KEY } from "@/lib/demo-inbox";
import { useEffect, useState } from "react";

export function PipelineInboxRail({
  onOrderStarted,
}: {
  onOrderStarted: (orderId: string) => void;
}) {
  const [processedCount, setProcessedCount] = useState(0);

  useEffect(() => {
    const sync = () => {
      try {
        const raw = sessionStorage.getItem(INBOX_STORAGE_KEY);
        const ids = raw ? (JSON.parse(raw) as string[]) : [];
        setProcessedCount(ids.length);
      } catch {
        setProcessedCount(0);
      }
    };
    sync();
    window.addEventListener("storage", sync);
    const id = setInterval(sync, 500);
    return () => {
      window.removeEventListener("storage", sync);
      clearInterval(id);
    };
  }, []);

  const newCount = useMemo(
    () =>
      DEMO_INBOX_ROWS.filter((r) => !r.seedProcessed).length - processedCount,
    [processedCount],
  );

  return (
    <aside className="w-full shrink-0 lg:w-[min(340px,30vw)]">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
          Inbox
        </p>
        <span className="rounded-full bg-[var(--color-gold-soft)] px-2 py-0.5 font-mono-ui text-[10px] text-[var(--color-ink)]">
          {Math.max(0, newCount)} new
        </span>
      </div>
      <p className="mt-1 font-mono-ui text-[10px] text-[var(--color-muted)]">
        orders@mockprod.example
      </p>
      <div className="mt-3 [&_.demo-inbox-rail]:w-full [&_p.font-mono-ui.uppercase]:hidden">
        <DemoInboxRail onOrderStarted={onOrderStarted} />
      </div>
    </aside>
  );
}