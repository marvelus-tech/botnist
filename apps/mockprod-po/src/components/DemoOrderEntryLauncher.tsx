"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  DEMO_SCENARIOS,
  type DemoScenarioId,
} from "@/lib/demo-scenarios";

export function DemoOrderEntryLauncher() {
  const router = useRouter();
  const [busy, setBusy] = useState<DemoScenarioId | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [badFileMsg, setBadFileMsg] = useState<string | null>(null);

  async function runScenario(id: DemoScenarioId) {
    setError(null);
    setBadFileMsg(null);

    if (id === "bad-file") {
      setBadFileMsg(
        "We could not read this file. Upload a PDF, image, or email, or enter the order manually.",
      );
      return;
    }

    setBusy(id);
    try {
      const res = await fetch("/api/demo/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenario: id }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Could not start demo");
      router.push(`/orders/${json.id}/review?demo=1`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start demo");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-6 shadow-[0_24px_60px_-40px_rgba(10,10,10,0.55)]">
        <h2 className="font-display text-2xl">Walkthrough</h2>
        <p className="mt-2 max-w-2xl text-[var(--color-muted)]">
          Start with the normal path (under 90 seconds). Then trigger each error case to see what
          is held for human review and how the system recovers. Nothing is written to ERP, CRM, or
          email until you approve.
        </p>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => void runScenario("happy")}
          className="demo-cta mt-6 w-full rounded-xl px-5 py-4 text-left text-[var(--color-ink)] disabled:opacity-60 sm:w-auto"
        >
          <span className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-gold)]">
            Normal path
          </span>
          <span className="mt-1 block font-display text-xl">
            {busy === "happy" ? "Starting…" : "Run happy-path demo"}
          </span>
        </button>
      </section>

      <section>
        <h2 className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
          Error cases (trigger on purpose)
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DEMO_SCENARIOS.filter((s) => s.isErrorDemo).map((scenario) => (
            <button
              key={scenario.id}
              type="button"
              disabled={busy !== null}
              onClick={() => void runScenario(scenario.id)}
              className="rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] p-4 text-left shadow-sm transition hover:border-[var(--color-gold)] hover:shadow-md disabled:opacity-60"
            >
              <span className="font-mono-ui text-xs text-[var(--color-muted)]">
                {busy === scenario.id ? "Loading…" : scenario.label}
              </span>
              <p className="mt-2 text-sm text-[var(--color-ink)]">{scenario.blurb}</p>
            </button>
          ))}
        </div>
        {badFileMsg ? (
          <div
            role="alert"
            className="demo-alert mt-4 rounded-xl border px-4 py-3 text-sm"
          >
            <p className="font-medium">Held: no order created</p>
            <p className="mt-1 text-[var(--color-muted)]">{badFileMsg}</p>
          </div>
        ) : null}
        {error ? (
          <p className="mt-3 text-sm text-[var(--color-error)]">{error}</p>
        ) : null}
      </section>

      <p className="text-sm text-[var(--color-muted)]">
        Need the operator pipeline view?{" "}
        <Link href="/queue" className="text-[var(--color-ink)] underline">
          Open review queue
        </Link>
      </p>
    </div>
  );
}