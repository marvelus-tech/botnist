"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DEMO_SAMPLE_POS } from "@/lib/demo-samples";
import {
  DEMO_SCENARIOS,
  type DemoScenarioId,
} from "@/lib/demo-scenarios";

export function DemoOrderEntryLauncher() {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [badFileMsg, setBadFileMsg] = useState<string | null>(null);

  async function postStart(body: Record<string, string>) {
    const res = await fetch("/api/demo/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error ?? "Could not start demo");
    router.push(`/orders/${json.id}/review?demo=1`);
    router.refresh();
  }

  async function runSample(sampleId: string) {
    setError(null);
    setBadFileMsg(null);
    setBusy(sampleId);
    try {
      await postStart({ sampleId, scenario: "happy" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start demo");
    } finally {
      setBusy(null);
    }
  }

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
      await postStart({ scenario: id });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start demo");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-10">
      <section>
        <h2 className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
          Sample purchase orders (pick one)
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-[var(--color-muted)]">
          Three fictional customers, three intake formats. Totals and SKUs match the MockProd
          catalog so the checks feel like your own paperwork.
        </p>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {DEMO_SAMPLE_POS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              disabled={busy !== null}
              onClick={() => void runSample(sample.id)}
              className="demo-focus-panel rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-5 text-left transition hover:border-[var(--color-gold)] disabled:opacity-60"
            >
              <span className="font-mono-ui text-[10px] uppercase text-[var(--color-gold)]">
                {sample.formatLabel}
              </span>
              <h3 className="font-display mt-2 text-xl">{sample.title}</h3>
              <p className="mt-2 text-sm text-[var(--color-muted)]">{sample.description}</p>
              <p className="mt-3 font-mono-ui text-xs text-[var(--color-muted)]">
                {busy === sample.id ? "Loading…" : "Run this PO"}
              </p>
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-6 shadow-[0_24px_60px_-40px_rgba(10,10,10,0.55)]">
        <h2 className="font-display text-2xl">Walkthrough</h2>
        <p className="mt-2 max-w-2xl text-[var(--color-muted)]">
          After you pick a sample PO, edit a line if you like and approve. Then trigger each error
          case below to see a single check fail at a time. Nothing writes or sends until you approve.
        </p>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => void runSample("midwest-clean")}
          className="demo-cta mt-6 w-full rounded-xl px-5 py-4 text-left text-[var(--color-ink)] disabled:opacity-60 sm:w-auto"
        >
          <span className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-gold)]">
            Quick start
          </span>
          <span className="mt-1 block font-display text-xl">
            {busy === "midwest-clean" ? "Starting…" : "Midwest clean PDF (90 sec path)"}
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