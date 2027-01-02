"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DemoPageHeader } from "@/components/shell/DemoPageHeader";
import { useRegisterDemoOptions } from "@/components/shell/demo-options-registry";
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

  const togglePresenter = useCallback(() => {
    setPresenter((p) => {
      const next = !p;
      sessionStorage.setItem(PRESENTER_KEY, next ? "1" : "0");
      window.dispatchEvent(new Event("mockprod-presenter"));
      return next;
    });
  }, []);

  const resetDemo = useCallback(async () => {
    setResetting(true);
    try {
      sessionStorage.removeItem(INBOX_STORAGE_KEY);
      sessionStorage.setItem(UPLOADS_HOUR_KEY, "1");
      window.dispatchEvent(new Event(INBOX_RESET_EVENT));
      const res = await fetch("/api/demo/reset", { method: "POST" });
      const json = (await res.json()) as { showcaseOrderId?: string };
      router.push(json.showcaseOrderId ? `/?order=${json.showcaseOrderId}` : "/");
      router.refresh();
    } finally {
      setResetting(false);
    }
  }, [router]);

  useRegisterDemoOptions({
    presenterOpen: presenter,
    onTogglePresenter: togglePresenter,
    onReset: () => void resetDemo(),
    resetDisabled: resetting,
  });

  return (
    <div className="space-y-2">
      <DemoPageHeader
        eyebrow={`Oakmere Industrial · Uploads this hour ${uploads} of 50`}
        title="Customer POs"
        description="AI reads the PDF. Plain code checks it. A person approves. Then it goes to all four places."
      />
    </div>
  );
}