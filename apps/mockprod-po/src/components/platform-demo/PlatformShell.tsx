"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DEMO_DATE_LABEL, DEMO_SITE_LABEL, PLATFORM_DEMO_STORAGE_KEY } from "@/lib/platform-demo/constants";
import {
  APPROVAL_AUDIT,
  consolidationMath,
  buildInitialPlatformState,
  LICENSE_AFTER,
  LICENSE_BEFORE,
  searchHits,
  taskTilesForRole,
} from "@/lib/platform-demo/fixtures";
import { personaById, PERSONAS } from "@/lib/platform-demo/personas";
import {
  retrySystemSync,
  setRole,
  setSearchQuery,
  setView,
  toggleChecklist,
  tryOpenApprovals,
  tryOpenConsolidation,
} from "@/lib/platform-demo/reducer";
import type { PlatformRoleId, PlatformView, SyncStatus } from "@/lib/platform-demo/types";

const VIEW_TABS: { id: PlatformView; label: string; oakmereLabel: string }[] = [
  { id: "home", label: "Home", oakmereLabel: "Start page" },
  { id: "search", label: "Search", oakmereLabel: "Find anything" },
  { id: "systems", label: "Connected systems", oakmereLabel: "Linked systems" },
  { id: "consolidation", label: "Licences", oakmereLabel: "Tool consolidation" },
  { id: "checklist", label: "Discovery", oakmereLabel: "What teams actually click" },
  { id: "approvals", label: "Approvals", oakmereLabel: "Approval trail" },
];

function syncBadge(status: SyncStatus) {
  if (status === "ok") return "Synced";
  if (status === "stale") return "Stale";
  return "Failed";
}

export function PlatformShell() {
  const [state, setState] = useState(() => buildInitialPlatformState());
  const persona = useMemo(() => personaById(state.roleId), [state.roleId]);
  const tasks = useMemo(() => taskTilesForRole(state.roleId), [state.roleId]);
  const hits = useMemo(() => searchHits(state.searchQuery), [state.searchQuery]);
  const math = useMemo(() => consolidationMath(), []);

  useEffect(() => {
    const raw = sessionStorage.getItem(PLATFORM_DEMO_STORAGE_KEY);
    if (raw) {
      try {
        setState(JSON.parse(raw));
      } catch {
        /* */
      }
    }
  }, []);

  useEffect(() => {
    sessionStorage.setItem(PLATFORM_DEMO_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const resetDemo = useCallback(async () => {
    await fetch("/api/platform-demo/reset", { method: "POST" });
    sessionStorage.removeItem(PLATFORM_DEMO_STORAGE_KEY);
    setState(buildInitialPlatformState());
  }, []);

  return (
    <div className="min-w-0 space-y-6 overflow-x-hidden" data-testid="platform-demo-page">
      <header className="flex min-w-0 flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-mono-ui text-xs text-[var(--color-muted)]">{DEMO_SITE_LABEL}</p>
          <h1 className="font-display text-3xl text-[var(--color-ink)]">One workspace for your team</h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--color-muted)]">
            Single sign-in, Oakmere menu names, and live counts from the same demo data as PO entry through invoice
            checks. ERP stays the financial record.
          </p>
        </div>
        <button type="button" className="demo-link text-xs" onClick={() => void resetDemo()}>
          Reset demo
        </button>
      </header>

      <div className="flex flex-wrap items-center gap-3 text-xs" data-testid="platform-role-switcher">
        <span className="text-[var(--color-muted)]">Role preview</span>
        {PERSONAS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`rounded-full border px-3 py-1 ${
              state.roleId === p.id
                ? "border-[var(--color-success)] bg-[var(--color-success-soft)] text-[var(--color-ink)]"
                : "border-[var(--color-line)] text-[var(--color-muted)]"
            }`}
            onClick={() => setState((s) => setRole(s, p.id as PlatformRoleId))}
            data-testid={`role-${p.id}`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <p className="text-xs text-[var(--color-muted)]">
        Company: <span className="font-medium text-[var(--color-ink)]">{state.companyLabel}</span> (Fort Wayne) ·{" "}
        {DEMO_DATE_LABEL}
      </p>

      {state.permissionDeniedFlash ? (
        <div
          className="rounded-lg border border-[var(--color-gold)]/50 bg-[var(--color-gold-soft)] px-4 py-3 text-sm"
          data-testid="platform-permission-denied"
        >
          {state.permissionDeniedFlash}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2 text-xs" data-testid="platform-view-tabs">
        {VIEW_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              if (t.id === "consolidation") setState((s) => tryOpenConsolidation(s));
              else if (t.id === "approvals") setState((s) => tryOpenApprovals(s));
              else setState((s) => setView(s, t.id));
            }}
            className={`rounded-full px-3 py-1 ${
              state.view === t.id
                ? "bg-[var(--color-gold-soft)] text-[var(--color-ink)]"
                : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
            }`}
            data-testid={`platform-tab-${t.id}`}
            title={t.oakmereLabel}
          >
            {t.oakmereLabel}
          </button>
        ))}
      </div>

      {state.view === "home" ? (
        <section className="space-y-4" data-testid="platform-home">
          <h2 className="font-display text-2xl" data-testid="platform-greeting">
            Good morning, {persona.firstName}
          </h2>
          <p className="text-sm text-[var(--color-muted)]">
            {persona.title} · frequent tasks pulled from customer POs, suppliers, freight, QC photos, and invoice
            checks.
          </p>
          <form
            className="flex max-w-xl flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const q = String(fd.get("q") ?? "");
              setState((s) => setSearchQuery(s, q));
            }}
          >
            <input
              name="q"
              className="min-w-0 flex-1 rounded-lg border border-[var(--color-line)] px-3 py-2 text-sm"
              placeholder="Search customers, jobs, orders, POs, invoices, photos..."
              data-testid="platform-global-search-input"
            />
            <button type="submit" className="demo-cta rounded-lg px-4 py-2 text-sm">
              Search
            </button>
          </form>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tasks.map((t) => (
              <Link
                key={t.id}
                href={t.href}
                className="rounded-lg border border-[var(--color-line)] bg-white p-4 hover:bg-[var(--color-surface-soft)]"
                data-testid={`task-tile-${t.id}`}
              >
                <p className="text-xs text-[var(--color-muted)]">Demo {t.demoNumber}</p>
                <p className="mt-1 font-medium">{t.label}</p>
                <p className="mt-2 font-display text-3xl text-[var(--color-success)]">{t.count}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {state.view === "search" ? (
        <section className="space-y-4" data-testid="platform-search-view">
          <h2 className="font-display text-xl">Find anything</h2>
          <form
            className="flex max-w-xl flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              setState((s) => setSearchQuery(s, String(fd.get("q") ?? "")));
            }}
          >
            <input
              name="q"
              defaultValue={state.searchQuery}
              className="min-w-0 flex-1 rounded-lg border border-[var(--color-line)] px-3 py-2 text-sm"
              data-testid="platform-global-search-input"
            />
            <button type="submit" className="demo-cta-secondary rounded-lg px-3 py-2 text-sm">
              Search
            </button>
          </form>
          {hits.length === 0 ? (
            <div
              data-testid="platform-search-empty"
              className="rounded-lg border border-dashed border-[var(--color-line)] px-4 py-6 text-sm text-[var(--color-muted)]"
            >
              <p>No matches yet.</p>
              <p className="mt-2">
                Try <strong>Kessler</strong> to see the order, QC photos, dent claim, and freight invoice in one list.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--color-line)] rounded-lg border border-[var(--color-line)] bg-white">
              {hits.map((h) => (
                <li key={h.id} className="px-4 py-3 text-sm" data-testid={`search-hit-${h.id}`}>
                  <Link href={h.href} className="font-medium hover:underline">
                    {h.title}
                  </Link>
                  <p className="text-xs text-[var(--color-muted)]">
                    {h.kind} · {h.subtitle}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {state.view === "systems" ? (
        <section className="space-y-4" data-testid="platform-systems">
          <h2 className="font-display text-xl">Linked systems</h2>
          <div className="space-y-3">
            {state.systems.map((sys) => (
              <div key={sys.id} className="rounded-lg border border-[var(--color-line)] bg-white p-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">{sys.name}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      sys.status === "ok"
                        ? "bg-[var(--color-success-soft)] text-[var(--color-success)]"
                        : sys.status === "stale"
                          ? "bg-[var(--color-gold-soft)]"
                          : "bg-red-50 text-red-700"
                    }`}
                    data-testid={`sync-status-${sys.id}`}
                  >
                    {syncBadge(sys.status)}
                  </span>
                </div>
                <p className="text-xs text-[var(--color-muted)]">{sys.role}</p>
                <p className="mt-2 text-xs">Last sync: {sys.lastSyncLabel}</p>
                <p className="mt-2 text-[var(--color-muted)]">{sys.readWrite}</p>
                {sys.erpWritesNote ? (
                  <p className="mt-2 text-xs font-medium text-[var(--color-ink)]">{sys.erpWritesNote}</p>
                ) : null}
                {sys.status !== "ok" ? (
                  <button
                    type="button"
                    className="demo-cta-secondary mt-3 rounded-lg px-3 py-1.5 text-xs"
                    onClick={() => setState((s) => retrySystemSync(s, sys.id))}
                    data-testid={`sync-retry-${sys.id}`}
                  >
                    Retry sync
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {state.view === "consolidation" && persona.canSeeConsolidation ? (
        <section className="space-y-4" data-testid="platform-consolidation">
          <h2 className="font-display text-xl">Tool consolidation (example figures)</h2>
          <p className="text-sm text-[var(--color-muted)]">
            Illustrative licence inventory for a 120-person manufacturer. Adjust for your actual contracts.
          </p>
          <div className="grid gap-4 lg:grid-cols-2">
            <ConsolidationTable title="Before" rows={LICENSE_BEFORE} showPricing={persona.canSeePricing} />
            <ConsolidationTable title="After" rows={LICENSE_AFTER} showPricing={persona.canSeePricing} />
          </div>
          {persona.canSeePricing ? (
            <div className="rounded-lg border border-[var(--color-line)] bg-[var(--color-surface-soft)] p-4 text-sm" data-testid="payback-summary">
              <p>
                Monthly licences before: <strong>${math.before.toLocaleString()}</strong> · after:{" "}
                <strong>${math.after.toLocaleString()}</strong> · savings{" "}
                <strong>${math.monthlySave.toLocaleString()}/mo</strong>
              </p>
              <p className="mt-2">
                Annual savings: ${math.annualSave.toLocaleString()} · upfront build (example): $
                {math.upfrontUsd.toLocaleString()}
              </p>
              <p className="mt-2 font-medium">
                Year one net: ${math.yearOneNet.toLocaleString()} (savings minus upfront, honest maths)
              </p>
              <p className="mt-1 text-[var(--color-muted)]">
                Simple payback on recurring savings: about {math.paybackMonths} months after go-live, not counting year
                one net negative.
              </p>
            </div>
          ) : null}
        </section>
      ) : null}

      {state.view === "checklist" ? (
        <section className="space-y-4" data-testid="platform-checklist">
          <h2 className="font-display text-xl">What each team actually clicks</h2>
          <p className="text-sm text-[var(--color-muted)]">
            Observation list becomes acceptance tests for go-live. Check items as teams sign off.
          </p>
          <ul className="space-y-2">
            {state.checklist.map((c) => (
              <li key={c.id} className="flex gap-3 rounded-lg border border-[var(--color-line)] bg-white px-3 py-2 text-sm">
                <input
                  type="checkbox"
                  checked={c.checked}
                  onChange={() => setState((s) => toggleChecklist(s, c.id))}
                  data-testid={`checklist-${c.id}`}
                />
                <span>
                  <strong>{c.team}</strong> · {c.task}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {state.view === "approvals" && persona.canApprove ? (
        <section className="space-y-4" data-testid="platform-approvals">
          <h2 className="font-display text-xl">Approval trail</h2>
          <p className="text-sm text-[var(--color-muted)]">
            Human approvals across demos 1 through 5. ERP writes always appear here first.
          </p>
          <div className="overflow-x-auto rounded-lg border border-[var(--color-line)]">
            <table className="w-full text-xs">
              <thead className="bg-[var(--color-surface-soft)] text-left">
                <tr>
                  <th className="px-2 py-2">When</th>
                  <th className="px-2 py-2">Who</th>
                  <th className="px-2 py-2">Action</th>
                  <th className="px-2 py-2">Record</th>
                </tr>
              </thead>
              <tbody>
                {APPROVAL_AUDIT.map((r) => (
                  <tr key={r.id} className="border-t border-[var(--color-line)]">
                    <td className="px-2 py-2 whitespace-nowrap">{r.whenLabel}</td>
                    <td className="px-2 py-2">{r.who}</td>
                    <td className="px-2 py-2">{r.action}</td>
                    <td className="px-2 py-2">
                      {r.record}
                      <span className="block text-[var(--color-muted)]">{r.demo}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function ConsolidationTable({
  title,
  rows,
  showPricing,
}: {
  title: string;
  rows: typeof LICENSE_BEFORE;
  showPricing: boolean;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-[var(--color-line)]">
      <table className="w-full text-xs">
        <thead className="bg-[var(--color-surface-soft)]">
          <tr>
            <th className="px-2 py-2 text-left">{title}</th>
            <th className="px-2 py-2">Seats</th>
            {showPricing ? <th className="px-2 py-2 text-right">$/mo</th> : null}
            <th className="px-2 py-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.tool} className="border-t border-[var(--color-line)]">
              <td className="px-2 py-2">{r.tool}</td>
              <td className="px-2 py-2">{r.seats}</td>
              {showPricing ? <td className="px-2 py-2 text-right font-mono-ui">${r.monthlyUsd}</td> : null}
              <td className="px-2 py-2">{r.disposition}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}