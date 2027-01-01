"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  INBOX_RESET_EVENT,
  INBOX_STORAGE_KEY,
  PRESENTER_KEY,
  UPLOADS_HOUR_KEY,
} from "@/lib/demo-inbox";

export function CustomerPOsPageHeader() {
  const router = useRouter();
  const [uploads, setUploads] = useState(1);
  const [presenter, setPresenter] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    const n = Number(sessionStorage.getItem(UPLOADS_HOUR_KEY) ?? "1");
    setUploads(Number.isFinite(n) && n > 0 ? n : 1);
    setPresenter(sessionStorage.getItem(PRESENTER_KEY) === "1");
  }, []);

  function togglePresenter() {
    const next = !presenter;
    setPresenter(next);
    sessionStorage.setItem(PRESENTER_KEY, next ? "1" : "0");
    window.dispatchEvent(new Event("mockprod-presenter"));
  }

  async function resetDemo() {
    setResetting(true);
    try {
      sessionStorage.removeItem(INBOX_STORAGE_KEY);
      sessionStorage.setItem(UPLOADS_HOUR_KEY, "1");
      window.dispatchEvent(new Event(INBOX_RESET_EVENT));
      const res = await fetch("/api/demo/reset", { method: "POST" });
      const json = (await res.json()) as { showcaseOrderId?: string };
      router.push(
        json.showcaseOrderId ? `/?order=${json.showcaseOrderId}` : "/",
      );
      router.refresh();
    } finally {
      setResetting(false);
    }
  }

  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-line)] pb-6">
      <div className="max-w-2xl">
        <h1 className="font-display text-4xl">Customer POs</h1>
        <p className="mt-2 text-[var(--color-muted)]">
          AI reads the PDF. Plain code checks it. A person approves. Then it goes
          to all four places.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3 font-mono-ui text-xs text-[var(--color-muted)]">
        <span>Uploads this hour: {uploads} of 50</span>
        <button
          type="button"
          onClick={togglePresenter}
          className={`rounded-full border px-3 py-1 ${
            presenter
              ? "border-[var(--color-gold)] bg-[var(--color-gold-soft)] text-[var(--color-ink)]"
              : "border-[var(--color-line)] bg-white"
          }`}
        >
          Presentation {presenter ? "on" : "off"}
        </button>
        <button
          type="button"
          disabled={resetting}
          onClick={() => void resetDemo()}
          className="rounded-full border border-[var(--color-line)] bg-white px-3 py-1 hover:text-[var(--color-ink)]"
        >
          {resetting ? "Resetting…" : "Reset demo"}
        </button>
      </div>
    </header>
  );
}