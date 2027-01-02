"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DEMO_DATE_LABEL, DEMO_SITE_LABEL, PLATFORM_DEMO_STORAGE_KEY, PLATFORM_PRESENTER_KEY } from "@/lib/platform-demo/constants";
import {
  consolidationMath,
  buildInitialPlatformState,
  LICENSE_AFTER,
  LICENSE_BEFORE,
  sumLicenseMonthly,
  searchHitMetaLine,
  searchHitsForRole,
  sortedApprovalAudit,
  taskTilesForRole,
} from "@/lib/platform-demo/fixtures";
import { personaById, PERSONAS } from "@/lib/platform-demo/personas";
import {
  retrySystemSync,
  setApprovalFilter,
  setRole,
  setSearchQuery,
  setView,
  toggleChecklist,
  tryOpenApprovals,
  tryOpenConsolidation,
} from "@/lib/platform-demo/reducer";
import { ConsolidationInsights } from "@/components/shell/ConsolidationInsights";
import { StatusPill, dispositionTone, syncTone } from "@/components/shell/StatusPill";
import { SystemMark } from "@/components/shell/SystemMark";
import type { PlatformRoleId, PlatformView } from "@/lib/platform-demo/types";

const VIEW_TABS: { id: PlatformView; label: string; oakmereLabel: string }[] = [
  { id: "home", label: "Home", oakmereLabel: "Start page" },
  { id: "search", label: "Search", oakmereLabel: "Find anything" },
  { id: "systems", label: "Connected systems", oakmereLabel: "Linked systems" },
  { id: "consolidation", label: "Licences", oakmereLabel: "Tool consolidation" },
  { id: "checklist", label: "Discovery", oakmereLabel: "What teams actually click" },
  { id: "approvals", label: "Approvals", oakmereLabel: "Approval trail" },
];

const PRESENTER_NOTES = [
  "Role preview switches start pages: Purchasing and Operations see POs, freight, QC, and invoices; Shop floor sees QC due and jobs to ship without pricing; Accounts payable sees invoice exceptions and payment holds.",
  "Search Kessler on Jan 7: customer Kessler-Dunn, job 24-127 utility cart (1 unit, 7 at-ship QC photos). No supplier invoice in Kessler results (Kestrel Fastener is a separate vendor in invoice audit). Dent claim email is Jan 21 — use QC demo Presentation scenarios, not search on demo day.",
  "Linked systems: SharePoint photo sync failed — Retry to show recovery. Salesforce is read-only during cutover; day-to-day customer work stays in this workspace.",
];

function formatUsd(n: number, signed = false) {
  const abs = Math.abs(n).toLocaleString("en-US");
  if (!signed) return `$${abs}`;
  if (n < 0) return `-$${abs}`;
  if (n > 0) return `+$${abs}`;
  return `$0`;
}

export function PlatformShell() {
  const [state, setState] = useState(() => buildInitialPlatformState());
  const [presenter, setPresenter] = useState(false);
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);
  const demoMenuRef = useRef<HTMLDivElement>(null);
  const persona = useMemo(() => personaById(state.roleId), [state.roleId]);
  const tasks = useMemo(() => taskTilesForRole(state.roleId), [state.roleId]);
  const hits = useMemo(() => searchHitsForRole(state.searchQuery, state.roleId), [state.searchQuery, state.roleId]);
  const math = useMemo(() => consolidationMath(), []);
  const auditRows = useMemo(() => sortedApprovalAudit(), []);
  const approverOptions = useMemo(() => {
    const names = new Set(auditRows.map((r) => r.who));
    return [...names].sort();
  }, [auditRows]);
  const filteredAudit = useMemo(() => {
    if (state.approvalFilter === "all") return auditRows;
    return auditRows.filter((r) => r.who === state.approvalFilter);
  }, [auditRows, state.approvalFilter]);

  useEffect(() => {
    const raw = sessionStorage.getItem(PLATFORM_DEMO_STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as ReturnType<typeof buildInitialPlatformState>;
        setState({ ...buildInitialPlatformState(), ...parsed, systems: parsed.systems ?? buildInitialPlatformState().systems });
      } catch {
        /* */
      }
    }
    setPresenter(sessionStorage.getItem(PLATFORM_PRESENTER_KEY) === "1");
  }, []);

  useEffect(() => {
    sessionStorage.setItem(PLATFORM_DEMO_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    if (!demoMenuOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (demoMenuRef.current && !demoMenuRef.current.contains(e.target as Node)) setDemoMenuOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [demoMenuOpen]);

  const resetDemo = useCallback(async () => {
    await fetch("/api/platform-demo/reset", { method: "POST" });
    sessionStorage.removeItem(PLATFORM_DEMO_STORAGE_KEY);
    setState(buildInitialPlatformState());
  }, []);

  const homeBlurb =
    state.roleId === "luis_shop"
      ? "QC photo sets and jobs shipping this week. Supplier invoices and licence pricing are not shown for shop floor."
      : state.roleId === "jordan_accounts"
        ? "Supplier invoice exceptions and payment export holds. QC workflows stay with shop and purchasing."
        : "What needs your attention across customer orders, suppliers, freight, QC, and invoices.";

  const activeTab = VIEW_TABS.find((t) => t.id === state.view) ?? VIEW_TABS[0]!;

  return (
    <div className="min-w-0 space-y-5 overflow-x-hidden" data-testid="platform-demo-page">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="ui-viewing-as" data-testid="platform-role-switcher">
          <span className="text-[var(--color-muted-soft)]">Viewing as</span>
          <select
            data-testid="platform-role-select"
            value={state.roleId}
            onChange={(e) => setState((s) => setRole(s, e.target.value as PlatformRoleId))}
            aria-label="Viewing as"
          >
            {PERSONAS.map((p) => (
              <option key={p.id} value={p.id} data-testid={`role-${p.id}`}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
        <div className="relative" ref={demoMenuRef}>
          <button
            type="button"
            className="ui-btn-ghost"
            onClick={() => setDemoMenuOpen((o) => !o)}
            aria-expanded={demoMenuOpen}
            data-testid="platform-demo-menu"
          >
            Demo options
          </button>
          {demoMenuOpen ? (
            <div className="ui-demo-menu-panel" data-testid="platform-demo-menu-panel">
              <button
                type="button"
                onClick={() => {
                  setPresenter((p) => {
                    const n = !p;
                    sessionStorage.setItem(PLATFORM_PRESENTER_KEY, n ? "1" : "0");
                    return n;
                  });
                  setDemoMenuOpen(false);
                }}
                data-testid="platform-presenter-toggle"
              >
                {presenter ? "Hide scenarios" : "Presentation scenarios"}
              </button>
              <button
                type="button"
                onClick={() => {
                  void resetDemo();
                  setDemoMenuOpen(false);
                }}
                data-testid="platform-reset-demo"
              >
                Reset demo
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {state.view === "home" ? (
        <header className="min-w-0 space-y-2" data-testid="platform-intro-header">
          <p className="ui-eyebrow">{DEMO_SITE_LABEL}</p>
          <h1 className="ui-page-title">One workspace for your team</h1>
          <p className="max-w-2xl text-sm text-[var(--color-muted)]">
            Customer POs, supplier follow-ups, freight quotes, shop QC photos, and invoice checks share one sign-in.
            Global Shop stays the financial record; approvals land here before anything posts.
          </p>
          <p className="text-xs text-[var(--color-muted-soft)]">
            {state.companyLabel} · {DEMO_DATE_LABEL}
          </p>
        </header>
      ) : (
        <header className="min-w-0 space-y-1" data-testid="platform-compact-header">
          <p className="ui-eyebrow">
            {DEMO_SITE_LABEL} · {DEMO_DATE_LABEL}
          </p>
          <h1 className="ui-page-title">{activeTab.oakmereLabel}</h1>
        </header>
      )}

      {presenter ? (
        <div className="ui-inset-panel space-y-2 text-xs text-[var(--color-muted)]" data-testid="platform-presenter-panel">
          {PRESENTER_NOTES.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      ) : null}

      {!persona.canSeePricing ? (
        <div className="ui-inset-panel text-sm text-[var(--color-muted)]" data-testid="platform-role-pricing-banner">
          Shop floor preview · pricing and supplier invoices are limited to Purchasing, Operations, and Accounts.
        </div>
      ) : null}

      {state.permissionDeniedFlash ? (
        <div className="ui-inset-panel text-sm text-[var(--color-gold-ink)]" data-testid="platform-permission-denied">
          {state.permissionDeniedFlash}
        </div>
      ) : null}

      <div className="ui-tab-bar" data-testid="platform-view-tabs">
        {VIEW_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              if (t.id === "consolidation") setState((s) => tryOpenConsolidation(s));
              else if (t.id === "approvals") setState((s) => tryOpenApprovals(s));
              else setState((s) => setView(s, t.id));
            }}
            className={`ui-tab ${state.view === t.id ? "ui-tab-active" : ""}`}
            data-testid={`platform-tab-${t.id}`}
            title={t.oakmereLabel}
          >
            {t.oakmereLabel}
          </button>
        ))}
      </div>

      {state.view === "home" ? (
        <section className="space-y-4" data-testid="platform-home">
          <h2 className="ui-page-title text-[length:1.5rem]" data-testid="platform-greeting">
            Good morning, {persona.firstName}
          </h2>
          <p className="text-sm text-[var(--color-muted)]">
            {persona.title} · {homeBlurb}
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
              className="field-input min-w-0 flex-1"
              placeholder="Search customers, jobs, POs..."
              data-testid="platform-global-search-input"
            />
            <button type="submit" className="demo-cta px-4 py-2.5 text-sm">
              Search
            </button>
          </form>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tasks.map((t) => (
              <div
                key={t.id}
                className="ui-card p-5"
                data-testid={`task-tile-${t.id}`}
              >
                <p className="font-medium text-[var(--color-ink)]">{t.label}</p>
                <ul className="mt-3 space-y-1.5 text-xs">
                  {t.highlights.slice(0, 2).map((h) => (
                    <li key={h.label}>
                      <Link
                        href={h.href}
                        className="text-[var(--color-muted)] underline-offset-2 hover:text-[var(--color-ink)] hover:underline"
                      >
                        {h.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {state.view === "search" ? (
        <section className="space-y-4" data-testid="platform-search-view">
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
          {state.invoiceAccessDenied ? (
            <div
              className="rounded-lg border border-[var(--color-line)] bg-white px-4 py-6 text-sm"
              data-testid="platform-invoice-access-denied"
            >
              You don&apos;t have access to invoices. Ask Purchasing or Accounts payable if you need a supplier document.
            </div>
          ) : hits.length === 0 ? (
            <div
              data-testid="platform-search-empty"
              className="rounded-lg border border-dashed border-[var(--color-line)] px-4 py-6 text-sm text-[var(--color-muted)]"
            >
              <p>No matches for that query.</p>
              {persona.canSeePricing ? (
                <p className="mt-2">
                  Try <strong>Kessler</strong> for the customer, job 24-127, and QC photos (supplier invoices are separate vendors).
                </p>
              ) : (
                <p className="mt-2">
                  Try <strong>Kessler</strong> for the customer, job 24-127, and QC photos — no supplier invoices in
                  search.
                </p>
              )}
            </div>
          ) : (
            <ul className="ui-card divide-y divide-[var(--color-border)] overflow-hidden">
              {hits.map((h) => (
                <li key={h.id} className="px-4 py-3 text-sm" data-testid={`search-hit-${h.id}`}>
                  <Link href={h.href} className="font-medium hover:underline">
                    {h.title}
                  </Link>
                  <p className="text-xs text-[var(--color-muted)]">{searchHitMetaLine(h)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {state.view === "systems" ? (
        <section className="space-y-4" data-testid="platform-systems">
          <div className="space-y-3">
            {state.systems.map((sys) => (
              <div key={sys.id} className="ui-card flex gap-4 p-4 text-sm">
                <SystemMark id={sys.id} name={sys.name} />
                <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-[var(--color-ink)]">{sys.name}</p>
                  <span data-testid={`sync-status-${sys.id}`}>
                    <StatusPill tone={syncTone(sys.status)}>
                      {sys.status === "ok" ? "Synced" : sys.status === "stale" ? "Stale" : "Failed"}
                    </StatusPill>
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
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {state.view === "consolidation" && persona.canSeeConsolidation ? (
        <section className="space-y-4" data-testid="platform-consolidation">
          <p className="text-sm text-[var(--color-muted)]">
            Example figures for a 120-person manufacturer — adjust seat counts and contract rates for your business.
          </p>
          <ConsolidationInsights />
          <div className="grid gap-4 lg:grid-cols-2">
            <ConsolidationTable title="Before" rows={LICENSE_BEFORE} showPricing={persona.canSeePricing} />
            <ConsolidationTable title="After" rows={LICENSE_AFTER} showPricing={persona.canSeePricing} />
          </div>
          {persona.canSeePricing ? (
            <div className="ui-card p-5 text-sm" data-testid="payback-summary">
              <p>
                Upfront build: <strong>{formatUsd(math.upfrontUsd)}</strong>
              </p>
              <p className="mt-2">
                Licences before: <strong>{formatUsd(math.before)}</strong>/mo · after: <strong>{formatUsd(math.after)}</strong>
                /mo
              </p>
              <p className="mt-2">
                Monthly savings: <strong>{formatUsd(math.monthlySave)}</strong>
              </p>
              <p className="mt-2">
                Payback in about <strong>{math.paybackMonths} months</strong> on recurring savings after go-live.
              </p>
              <p className="mt-3 text-[var(--color-muted)]">
                Net after year one {formatUsd(math.yearOneNet, true)} · year two {formatUsd(math.yearTwoNet, true)} · year
                three {formatUsd(math.yearThreeNet, true)}
              </p>
            </div>
          ) : null}
        </section>
      ) : null}

      {state.view === "checklist" ? (
        <section className="space-y-4" data-testid="platform-checklist">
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
          <p className="text-sm text-[var(--color-muted)]">
            Human approvals across customer POs, suppliers, freight, QC, and invoices — newest last in this snapshot.
          </p>
          <label className="flex flex-wrap items-center gap-2 text-xs">
            Filter by person
            <select
              className="rounded-md border border-[var(--color-line)] px-2 py-1"
              value={state.approvalFilter}
              onChange={(e) => setState((s) => setApprovalFilter(s, e.target.value))}
              data-testid="approval-filter-person"
            >
              <option value="all">Everyone</option>
              {approverOptions.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <div className="ui-card overflow-x-auto p-0">
            <table className="ui-data-table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Who</th>
                  <th>Action</th>
                  <th>Record</th>
                </tr>
              </thead>
              <tbody>
                {filteredAudit.map((r) => (
                  <tr key={r.id} data-testid={`approval-row-${r.id}`}>
                    <td className="whitespace-nowrap">{r.whenLabel}</td>
                    <td>{r.who}</td>
                    <td>{r.action}</td>
                    <td>
                      <Link href={r.recordHref} className="font-medium hover:underline">
                        {r.record}
                      </Link>
                      <span className="block text-[var(--color-muted)]">{r.workflow}</span>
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
  const total = sumLicenseMonthly(rows);
  return (
    <div className="ui-card overflow-hidden p-0" data-testid={`licence-table-${title.toLowerCase()}`}>
      <table className="ui-data-table">
        <thead>
          <tr>
            <th>{title}</th>
            <th>Seats</th>
            {showPricing ? <th className="num">$/mo</th> : null}
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.tool}>
              <td className="font-medium">{r.tool}</td>
              <td>{r.seats}</td>
              {showPricing ? <td className="num">${r.monthlyUsd.toLocaleString("en-US")}</td> : null}
              <td>
                <StatusPill tone={dispositionTone(r.disposition)}>{r.disposition}</StatusPill>
              </td>
            </tr>
          ))}
          <tr className="ui-table-totals">
            <td>Totals</td>
            <td />
            {showPricing ? (
              <td className="num" data-testid={`licence-total-${title.toLowerCase()}`}>
                ${total.toLocaleString("en-US")}
              </td>
            ) : null}
            <td />
          </tr>
        </tbody>
      </table>
    </div>
  );
}