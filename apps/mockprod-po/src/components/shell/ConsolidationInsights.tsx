"use client";

import { consolidationMath } from "@/lib/platform-demo/fixtures";

function formatUsd(n: number, signed = false) {
  const abs = Math.abs(n).toLocaleString("en-US");
  if (!signed) return `$${abs}`;
  if (n < 0) return `-$${abs}`;
  if (n > 0) return `+$${abs}`;
  return "$0";
}

export function ConsolidationInsights() {
  const m = consolidationMath();
  const beforePct = 100;
  const afterPct = m.before > 0 ? Math.round((m.after / m.before) * 100) : 0;

  return (
    <div className="space-y-4" data-testid="consolidation-insights">
      <div className="ui-kpi-strip">
        <Kpi label="Monthly savings" value={formatUsd(m.monthlySave)} accent />
        <Kpi label="Payback" value={`${m.paybackMonths} mo`} />
        <Kpi label="Year 3 net" value={formatUsd(m.yearThreeNet, true)} />
      </div>
      <div className="ui-card p-5">
        <p className="ui-label">Licence spend before vs after</p>
        <p className="mt-1 text-xs text-[var(--color-muted)]">
          {formatUsd(m.before)}/mo → {formatUsd(m.after)}/mo ({100 - afterPct}% reduction)
        </p>
        <div className="mt-4 space-y-3">
          <Bar label="Before" amount={m.before} pct={beforePct} tone="before" />
          <Bar label="After" amount={m.after} pct={afterPct} tone="after" />
        </div>
      </div>
    </div>
  );
}

function Kpi({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`ui-kpi ${accent ? "ui-kpi-accent" : ""}`}>
      <p className="ui-kpi-label">{label}</p>
      <p className="ui-kpi-value font-mono-ui">{value}</p>
    </div>
  );
}

function Bar({ label, amount, pct, tone }: { label: string; amount: number; pct: number; tone: "before" | "after" }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs">
        <span className="font-medium text-[var(--color-ink)]">{label}</span>
        <span className="font-mono-ui text-[var(--color-muted)]">${amount.toLocaleString("en-US")}/mo</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
        <div
          className={`h-full rounded-full transition-all ${tone === "before" ? "bg-[var(--color-muted-strong)]" : "bg-[var(--color-gold)]"}`}
          style={{ width: `${Math.max(pct, 4)}%` }}
        />
      </div>
    </div>
  );
}