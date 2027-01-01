"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  INBOX_RESET_EVENT,
  INBOX_STORAGE_KEY,
  PRESENTER_KEY,
  UPLOADS_HOUR_KEY,
} from "@/lib/demo-inbox";

export function DemoToolbar() {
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
      await fetch("/api/demo/reset", { method: "POST" });
      router.push("/sample-order-entry");
      router.refresh();
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="flex shrink-0 flex-nowrap items-center gap-2 font-mono-ui text-[10px] text-[var(--color-muted)]">
      <span className="hidden lg:inline">Uploads {uploads}/50</span>
      <button
        type="button"
        onClick={togglePresenter}
        className={`rounded-full border px-2 py-0.5 ${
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
        className="rounded-full border border-[var(--color-line)] bg-white px-2 py-0.5 hover:text-[var(--color-ink)]"
      >
        {resetting ? "Resetting…" : "Reset demo"}
      </button>
    </div>
  );
}