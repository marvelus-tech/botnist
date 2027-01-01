import Link from "next/link";
import { DEMO_SUITE } from "@/lib/demo-suite";
import { DemoStage } from "@/components/DemoStage";

export default function DemoSuitePage() {
  return (
    <DemoStage>
      <div className="mx-auto w-full max-w-[var(--max-demo)] space-y-10">
        <header className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-8 shadow-[0_24px_60px_-40px_rgba(10,10,10,0.5)]">
          <p className="font-mono-ui text-xs uppercase tracking-[0.14em] text-[var(--color-muted)]">
            MockProd client demo suite
          </p>
          <h1 className="font-display mt-2 text-4xl">Boring automations, one screen at a time</h1>
          <p className="mt-3 max-w-2xl text-[var(--color-muted)]">
            Six standalone demos for manufacturers and distributors. Demos 1 and 2 are live. The
            rest will land in later phases. All data is fictional. Nothing sends or saves without an explicit
            approval step in each demo.
          </p>
          <Link
            href="/"
            className="mt-4 inline-block text-sm text-[var(--color-muted)] underline"
          >
            Operator pipeline (upload your own PDF)
          </Link>
        </header>

        <ul className="grid gap-4 lg:grid-cols-2">
          {DEMO_SUITE.map((entry) => {
            const live = entry.status === "live" && entry.href;
            return (
              <li
                key={entry.number}
                className={`rounded-2xl border p-6 ${
                  live
                    ? "demo-focus-panel border-[var(--color-gold)] bg-[var(--color-surface)]"
                    : "border-[var(--color-line)] bg-white/70 opacity-80"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="font-mono-ui text-xs text-[var(--color-muted)]">
                    Demo {entry.number}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono-ui text-[10px] uppercase ${
                      live
                        ? "bg-[var(--color-gold-soft)] text-[var(--color-ink)]"
                        : "border border-[var(--color-line)] text-[var(--color-muted)]"
                    }`}
                  >
                    {entry.status === "live" ? "Live" : "Planned"}
                  </span>
                </div>
                <h2 className="font-display mt-2 text-2xl">{entry.title}</h2>
                <p className="mt-2 text-sm text-[var(--color-muted)]">{entry.summary}</p>
                {live ? (
                  <Link
                    href={entry.href!}
                    className="demo-cta mt-5 inline-block rounded-lg px-4 py-2 text-sm font-medium"
                  >
                    Open demo
                  </Link>
                ) : (
                  <p className="mt-5 font-mono-ui text-xs text-[var(--color-muted)]">
                    Coming in a later phase
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </DemoStage>
  );
}