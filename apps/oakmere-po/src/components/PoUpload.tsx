"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function PoUpload() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFile(file: File) {
    setError(null);
    setBusy(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const up = await fetch("/api/upload", { method: "POST", body: form });
      const upJson = await up.json();
      if (!up.ok) throw new Error(upJson.error ?? "Upload failed");

      const ex = await fetch(`/api/orders/${upJson.id}/extract`, {
        method: "POST",
      });
      const exJson = await ex.json();
      if (!ex.ok) throw new Error(exJson.error ?? "Extraction failed");

      router.push(`/orders/${upJson.id}`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[var(--color-line)] bg-white p-6">
      <h2 className="font-display text-2xl">Drop purchase order PDF</h2>
      <p className="mt-2 text-[var(--color-muted)]">
        A person approves before anything is written to ERP, CRM, or email.
      </p>
      <label className="mt-6 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[var(--color-line)] bg-black/[0.02] px-6 py-12 hover:bg-black/[0.04]">
        <span className="font-mono-ui text-sm">
          {busy ? "Uploading and reading…" : "Choose a PDF"}
        </span>
        <input
          type="file"
          accept="application/pdf"
          className="hidden"
          disabled={busy}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void onFile(f);
          }}
        />
      </label>
      {error ? (
        <p className="mt-3 text-sm text-[var(--color-error)]">{error}</p>
      ) : null}
    </div>
  );
}