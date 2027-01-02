"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { DocumentPreview } from "@/components/invoice-match-demo/DocumentPreview";
import { contextualBanner, paymentsExportBlocked } from "@/lib/invoice-match-demo/banners";
import {
  DEMO_SITE_LABEL,
  INVOICE_MATCH_DEMO_STORAGE_KEY,
  INVOICE_MATCH_PRESENTER_KEY,
} from "@/lib/invoice-match-demo/constants";
import { formatDemoDateTime } from "@/lib/invoice-match-demo/dates";
import { formatDeltaCell, formatDeltaSummary } from "@/lib/invoice-match-demo/format-money";
import { buildInitialInvoiceMatchState, pairById } from "@/lib/invoice-match-demo/fixtures";
import {
  acceptDifference,
  approveCorrectionEmail,
  approveMatch,
  confirmUnpairedPairing,
  exportPayments,
  focusUnpairedInbox,
  rejectPair,
  requestCorrection,
  retryErpExport,
  selectPair,
  setView,
} from "@/lib/invoice-match-demo/reducer";
import {
  applyInvoiceScenario,
  type InvoicePresenterScenario,
} from "@/lib/invoice-match-demo/scenarios";
import type { InvoicePair, LineMatchStatus } from "@/lib/invoice-match-demo/types";

const PRESENTER: { id: InvoicePresenterScenario; label: string }[] = [
  { id: "baseline", label: "Baseline" },
  { id: "erp-timeout", label: "ERP timeout" },
  { id: "duplicate-focus", label: "Pair B overcharge" },
];

function lineStatusLabel(s: LineMatchStatus) {
  if (s === "matched") return "Match";
  if (s === "overcharge") return "Overcharge";
  if (s === "undercharge") return "Undercharge";
  if (s === "not_on_quote") return "Not on quote";
  if (s === "not_on_invoice") return "Missing on invoice";
  if (s === "short_ship") return "Short ship";
  return "Qty mismatch";
}

function LinePill({ status }: { status: LineMatchStatus }) {
  const cls =
    status === "matched"
      ? "bg-[var(--color-success-soft)] text-[var(--color-success)]"
      : "bg-[var(--color-gold-soft)] text-[var(--color-ink)]";
  return <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${cls}`}>{lineStatusLabel(status)}</span>;
}

export function InvoiceMatchShell() {
  const [state, setState] = useState(() => buildInitialInvoiceMatchState());
  const [presenter, setPresenter] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [acceptReason, setAcceptReason] = useState("");

  useEffect(() => {
    const raw = sessionStorage.getItem(INVOICE_MATCH_DEMO_STORAGE_KEY);
    if (raw) {
      try {
        setState(JSON.parse(raw));
      } catch {
        /* */
      }
    }
    setPresenter(sessionStorage.getItem(INVOICE_MATCH_PRESENTER_KEY) === "1");
  }, []);

  useEffect(() => {
    sessionStorage.setItem(INVOICE_MATCH_DEMO_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const selected = useMemo(() => pairById(state, state.selectedPairId), [state]);
  const displayBanner = useMemo(
    () => state.banner ?? contextualBanner(state),
    [state],
  );
  const exportBlocked = useMemo(() => paymentsExportBlocked(state), [state]);

  const auditStats = useMemo(() => {
    const matched = state.auditRows.filter((r) => r.status === "matched").length;
    const over = state.auditRows.filter((r) => r.status === "overcharge").length;
    const hoursSaved = matched * 0.2 + 2.5;
    return { matched, over, hoursSaved: hoursSaved.toFixed(1), unpaired: state.unpaired.length };
  }, [state]);

  const resetDemo = useCallback(async () => {
    setResetting(true);
    try {
      const res = await fetch("/api/invoice-match-demo/reset");
      setState(res.ok ? await res.json() : buildInitialInvoiceMatchState());
    } catch {
      setState(buildInitialInvoiceMatchState());
    } finally {
      setResetting(false);
    }
  }, []);

  return (
    <div className="min-w-0 w-full max-w-full space-y-6 overflow-x-hidden" data-testid="invoice-match-page">
      <header className="flex min-w-0 flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="font-mono-ui text-xs text-[var(--color-muted)]">{DEMO_SITE_LABEL}</p>
          <h1 className="font-display text-3xl text-[var(--color-ink)]">Invoice checks</h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--color-muted)]">
            AI reads each quote and invoice. Plain code compares price, quantity, and lines missing from the quote.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button type="button" className="demo-link" onClick={() => setState((s) => setView(s, "audit"))}>
            Audit last 3 months
          </button>
          <button
            type="button"
            className="demo-link"
            onClick={() => {
              setPresenter((p) => {
                const n = !p;
                sessionStorage.setItem(INVOICE_MATCH_PRESENTER_KEY, n ? "1" : "0");
                return n;
              });
            }}
          >
            {presenter ? "Hide scenarios" : "Presentation scenarios"}
          </button>
          <button type="button" className="demo-link" disabled={resetting} onClick={() => void resetDemo()}>
            Reset demo
          </button>
        </div>
      </header>

      {presenter ? (
        <div className="flex flex-wrap gap-2 rounded-lg border border-[var(--color-line)] bg-white p-3">
          {PRESENTER.map((s) => (
            <button
              key={s.id}
              type="button"
              className="rounded-md border border-[var(--color-line)] px-2 py-1 text-xs hover:bg-[var(--color-surface-soft)]"
              onClick={() => setState(applyInvoiceScenario(s.id))}
            >
              {s.label}
            </button>
          ))}
        </div>
      ) : null}

      {displayBanner ? (
        <div
          data-testid="invoice-match-banner"
          className={`min-w-0 rounded-lg border px-4 py-3 text-sm ${
            displayBanner.tone === "warn"
              ? "border-[var(--color-gold)]/50 bg-[var(--color-gold-soft)]"
              : displayBanner.tone === "success"
                ? "border-[var(--color-success)]/40 bg-[var(--color-success-soft)]"
                : "border-[var(--color-line)] bg-white"
          }`}
        >
          <p className="font-medium break-words">{displayBanner.title}</p>
          <p className="mt-1 break-words text-[var(--color-muted)]">{displayBanner.detail}</p>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2 text-xs" data-testid="invoice-match-tabs">
        <TabButton active={state.view === "inbox"} onClick={() => setState((s) => setView(s, "inbox"))}>
          Inbox
        </TabButton>
        <TabButton active={state.view === "comparison"} onClick={() => setState((s) => setView(s, "comparison"))}>
          Line comparison
        </TabButton>
        <TabButton active={state.view === "audit"} onClick={() => setState((s) => setView(s, "audit"))}>
          Audit last 3 months
        </TabButton>
      </div>

      <div
        className="min-w-0 rounded-lg border border-[var(--color-line)] bg-white px-4 py-3 text-sm"
        data-testid="erp-payment-bar"
      >
        <p className="font-medium">Payment export</p>
        <p className="mt-1 break-words text-[var(--color-muted)]">
          {exportBlocked
            ? "AP export on hold until invoice exceptions are cleared."
            : (state.erpDetail ?? "Export cleared invoices to Global Shop AP.")}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className={exportBlocked ? "demo-cta-secondary rounded-lg px-3 py-1.5 text-xs opacity-60" : "demo-cta rounded-lg px-3 py-1.5 text-xs"}
            disabled={exportBlocked}
            title={exportBlocked ? "Resolve open invoice exceptions first" : undefined}
            onClick={() => setState((s) => exportPayments(s))}
            data-testid="invoice-export-erp"
          >
            Export payments
          </button>
          {state.erpPaymentStatus === "timeout" ? (
            <button
              type="button"
              className="demo-cta-secondary rounded-lg px-3 py-1.5 text-xs"
              onClick={() => setState((s) => retryErpExport(s))}
              data-testid="invoice-erp-retry"
            >
              Retry ERP
            </button>
          ) : null}
        </div>
      </div>

      {state.view === "audit" ? <AuditTable state={state} stats={auditStats} /> : null}

      {state.view !== "audit" ? (
        <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,340px)_1fr]">
          <aside className="min-w-0 space-y-3" data-testid="invoice-inbox">
            <h2 className="font-display text-lg">Quote and invoice pairs</h2>
            {state.pairs.map((p) => (
              <PairCard
                key={p.id}
                pair={p}
                active={p.id === state.selectedPairId}
                onSelect={() => setState((s) => selectPair(s, p.id))}
              />
            ))}
            {state.unpaired.map((u) => (
              <div
                key={u.id}
                className="min-w-0 rounded-lg border border-dashed border-[var(--color-line)] p-3 text-xs"
              >
                <button
                  type="button"
                  className="w-full text-left"
                  onClick={() => setState((s) => focusUnpairedInbox(s))}
                  data-testid="unpaired-inbox-focus"
                >
                <p className="font-medium break-words">{u.supplierName}</p>
                <p className="text-[var(--color-muted)]">
                  {u.invoiceNumber} · ${u.amountUsd.toFixed(2)} · needs pairing
                </p>
                <p className="mt-2 text-[var(--color-muted)]">Candidates: {u.candidatePoRefs.join(", ")}</p>
                </button>
                <button
                  type="button"
                  className="demo-link mt-2"
                  data-testid="unpaired-pair-prompt"
                  onClick={() =>
                    setState((s) => confirmUnpairedPairing(s, u.id, u.candidatePoRefs[0] ?? "PO-unknown"))
                  }
                >
                  Pair to {u.candidatePoRefs[0]}
                </button>
              </div>
            ))}
          </aside>

          {selected ? (
            <ComparisonPanel
              key={selected.id}
              pair={selected}
              acceptReason={acceptReason}
              onAcceptReason={setAcceptReason}
              onApprove={() => setState((s) => approveMatch(s, selected.id))}
              onAccept={() => setState((s) => acceptDifference(s, selected.id, acceptReason))}
              onReject={() => setState((s) => rejectPair(s, selected.id))}
              onRequestCorrection={() => setState((s) => requestCorrection(s, selected.id))}
              onApproveEmail={() => setState((s) => approveCorrectionEmail(s, selected.id))}
            />
          ) : (
            <p className="text-sm text-[var(--color-muted)]">Select a pair to compare documents.</p>
          )}
        </div>
      ) : null}

      {state.outbox.length > 0 ? (
        <section className="rounded-lg border border-[var(--color-line)] bg-white p-4" data-testid="invoice-outbox">
          <h2 className="font-display text-lg">Outbox</h2>
          <ul className="mt-2 space-y-2 text-sm">
            {state.outbox.map((o) => (
              <li key={o.id}>
                <span className="font-medium">{o.subject}</span>
                <span className="text-[var(--color-muted)]"> · To {o.to} · Approved {o.approvedAtLabel}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3 py-1 ${
        active ? "bg-[var(--color-gold-soft)] text-[var(--color-ink)]" : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
      }`}
    >
      {children}
    </button>
  );
}

function PairCard({ pair, active, onSelect }: { pair: InvoicePair; active: boolean; onSelect: () => void }) {
  const quiet = pair.summary.allMatched && pair.resolution === "approved";
  return (
    <button
      type="button"
      onClick={onSelect}
      data-testid={`pair-card-${pair.id}`}
      className={`w-full max-w-full rounded-lg border p-3 text-left text-xs transition ${
        active ? "border-[var(--color-success)] bg-[var(--color-success-soft)]/40" : "border-[var(--color-line)] bg-white hover:bg-[var(--color-surface-soft)]"
      }`}
    >
      <p className="font-medium">{pair.supplierName}</p>
      <p className="text-[var(--color-muted)]">{pair.poRef} · {pair.invoice.reference}</p>
      {quiet ? (
        <p className="mt-2 text-[var(--color-success)]">Matched · about {pair.summary.estimatedMinutesSaved} min saved</p>
      ) : pair.summary.allMatched ? (
        <p className="mt-2 text-[var(--color-success)]">All lines match · ready to approve</p>
      ) : (
        <p className="mt-2">
          {pair.summary.matchedCount} match · {pair.summary.issueCount} exception
          {pair.summary.totalDeltaUsd !== 0 ? ` · ${formatDeltaSummary(pair.summary.totalDeltaUsd)}` : ""}
        </p>
      )}
      {pair.duplicateInvoiceNumber ? (
        <p className="mt-1 text-[var(--color-gold)]">Duplicate scan: {pair.duplicateInvoiceNumber}</p>
      ) : null}
    </button>
  );
}

function ComparisonPanel({
  pair,
  acceptReason,
  onAcceptReason,
  onApprove,
  onAccept,
  onReject,
  onRequestCorrection,
  onApproveEmail,
}: {
  pair: InvoicePair;
  acceptReason: string;
  onAcceptReason: (v: string) => void;
  onApprove: () => void;
  onAccept: () => void;
  onReject: () => void;
  onRequestCorrection: () => void;
  onApproveEmail: () => void;
}) {
  const [showAcceptReason, setShowAcceptReason] = useState(false);
  const cleanPair = pair.summary.allMatched;

  return (
    <section className="min-w-0 space-y-4" data-testid="invoice-comparison">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl">
            {pair.supplierName} · {pair.poRef}
          </h2>
          <p className="text-xs text-[var(--color-muted)]">Scanned {formatDemoDateTime(pair.scannedAtIso)}</p>
        </div>
        {pair.paymentHold ? (
          <span className="rounded-full border border-[var(--color-gold)]/50 bg-[var(--color-gold-soft)] px-2 py-0.5 text-[11px]">
            Payment on hold
          </span>
        ) : null}
      </div>

      {pair.quoteRevision ? (
        <div className="rounded-lg border border-[var(--color-line)] bg-[var(--color-surface-soft)] px-3 py-2 text-xs" data-testid="quote-revision">
          <p className="text-[var(--color-ink)]">
            Checked against {pair.quoteRevision.version}, approved {pair.quoteRevision.approvedAtLabel} by{" "}
            {pair.quoteRevision.approvedBy}. {pair.quoteRevision.note}
          </p>
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <DocumentPreview doc={pair.quote} testId="doc-preview-quote" />
        <DocumentPreview doc={pair.invoice} testId="doc-preview-invoice" />
      </div>

      {pair.summary.collapsedQuiet && pair.resolution === "approved" ? (
        <p className="text-sm text-[var(--color-success)]" data-testid="quiet-match-summary">
          All {pair.summary.matchedCount} lines matched. About {pair.summary.estimatedMinutesSaved} minutes saved on this
          invoice.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-[var(--color-line)]" data-testid="line-comparison-table">
          <table className="w-full min-w-[640px] text-xs">
            <thead className="bg-[var(--color-surface-soft)] text-left">
              <tr>
                <th className="px-2 py-2">Status</th>
                <th className="px-2 py-2">Quote line</th>
                <th className="px-2 py-2">Invoice line</th>
                <th className="px-2 py-2 text-right">Delta</th>
              </tr>
            </thead>
            <tbody>
              {pair.summary.rows.map((r) => (
                <tr key={r.id} className="border-t border-[var(--color-line)]" data-testid={`line-row-${r.skuKey}`}>
                  <td className="px-2 py-2">
                    <LinePill status={r.status} />
                    <p className="mt-1 text-[var(--color-muted)]">{r.detail}</p>
                  </td>
                  <td className="px-2 py-2">
                    {r.quoteLine
                      ? `${r.quoteLine.sku} · ${r.quoteLine.qty} @ $${r.quoteLine.unitPriceUsd.toFixed(2)}`
                      : "-"}
                  </td>
                  <td className="px-2 py-2">
                    {r.invoiceLine
                      ? `${r.invoiceLine.sku} · ${r.invoiceLine.qty} @ $${r.invoiceLine.unitPriceUsd.toFixed(2)}`
                      : "-"}
                  </td>
                  <td className="px-2 py-2 text-right font-mono-ui">{formatDeltaCell(r.deltaUsd)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-t border-[var(--color-line)] pt-3" data-testid="invoice-actions">
        {cleanPair ? (
          <button
            type="button"
            className="demo-cta rounded-lg px-3 py-1.5 text-xs"
            onClick={onApprove}
            data-testid="action-approve-match"
          >
            Approve match
          </button>
        ) : (
          <button
            type="button"
            className="demo-cta-secondary rounded-lg px-3 py-1.5 text-xs"
            onClick={onApprove}
            data-testid="action-approve-match"
          >
            Approve match
          </button>
        )}
        <button
          type="button"
          className="demo-cta-secondary rounded-lg px-3 py-1.5 text-xs"
          onClick={() => setShowAcceptReason(true)}
          data-testid="action-accept-diff"
        >
          Accept difference
        </button>
        {!cleanPair ? (
          <button
            type="button"
            className="demo-cta rounded-lg px-3 py-1.5 text-xs"
            onClick={onRequestCorrection}
            data-testid="action-request-correction"
          >
            Request corrected invoice
          </button>
        ) : (
          <button
            type="button"
            className="demo-cta-secondary rounded-lg px-3 py-1.5 text-xs"
            onClick={onRequestCorrection}
            data-testid="action-request-correction"
          >
            Request corrected invoice
          </button>
        )}
        <button type="button" className="demo-link px-2 py-1.5 text-xs" onClick={onReject}>
          Reject
        </button>
      </div>

      {showAcceptReason ? (
        <label className="block text-xs text-[var(--color-muted)]" data-testid="accept-diff-reason">
          Reason for accepting a difference
          <input
            className="mt-1 w-full max-w-md rounded border border-[var(--color-line)] px-2 py-1 text-[var(--color-ink)]"
            value={acceptReason}
            placeholder="e.g. VP signed off on freight surcharge"
            onChange={(e) => onAcceptReason(e.target.value)}
          />
          <button
            type="button"
            className="demo-cta-secondary mt-2 rounded-lg px-3 py-1.5 text-xs"
            onClick={onAccept}
          >
            Save acceptance
          </button>
        </label>
      ) : null}

      {pair.correctionDraft && !pair.correctionDraft.approved ? (
        <div className="rounded-lg border border-[var(--color-line)] bg-white p-4 text-sm" data-testid="correction-email-draft">
          <p className="text-xs text-[var(--color-muted)]">Supplier email (draft)</p>
          <p className="mt-2 font-medium">To: {pair.correctionDraft.to}</p>
          <p className="font-medium">Subject: {pair.correctionDraft.subject}</p>
          <div
            className="prose prose-sm mt-3 max-w-none text-[var(--color-ink)]"
            dangerouslySetInnerHTML={{ __html: pair.correctionDraft.bodyHtml }}
          />
          <button type="button" className="demo-cta mt-4 rounded-lg px-4 py-2 text-sm" data-testid="approve-correction-email" onClick={onApproveEmail}>
            Approve email
          </button>
        </div>
      ) : null}
    </section>
  );
}

function AuditTable({
  state,
  stats,
}: {
  state: ReturnType<typeof buildInitialInvoiceMatchState>;
  stats: { matched: number; over: number; hoursSaved: string; unpaired: number };
}) {
  return (
    <section className="space-y-4" data-testid="invoice-audit-view">
      <div className="grid gap-3 sm:grid-cols-4">
        <Stat label="Fully matched" value={String(stats.matched)} />
        <Stat label="Overcharges found" value={String(stats.over)} />
        <Stat label="Est. hours saved" value={stats.hoursSaved} />
        <Stat label="Unpaired" value={String(stats.unpaired)} />
      </div>
      <button type="button" className="demo-link text-xs">
        Export audit CSV
      </button>
      <div className="overflow-x-auto rounded-lg border border-[var(--color-line)]">
        <table className="w-full text-xs">
          <thead className="bg-[var(--color-surface-soft)] text-left">
            <tr>
              <th className="px-2 py-2">Supplier</th>
              <th className="px-2 py-2">Invoice</th>
              <th className="px-2 py-2">PO</th>
              <th className="px-2 py-2">Month</th>
              <th className="px-2 py-2">Status</th>
              <th className="px-2 py-2 text-right">Delta</th>
            </tr>
          </thead>
          <tbody>
            {state.auditRows.map((r) => (
              <tr key={r.id} className="border-t border-[var(--color-line)]">
                <td className="px-2 py-2">{r.supplierName}</td>
                <td className="px-2 py-2">{r.invoiceNumber}</td>
                <td className="px-2 py-2">{r.poRef || "-"}</td>
                <td className="px-2 py-2">{r.periodMonth}</td>
                <td className="px-2 py-2">{r.status}</td>
                <td className="px-2 py-2 text-right">{r.deltaUsd ? `$${r.deltaUsd.toFixed(2)}` : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {state.unpaired.length > 0 ? (
        <p className="text-xs text-[var(--color-muted)]">Unpaired invoices: {state.unpaired.map((u) => u.invoiceNumber).join(", ")}</p>
      ) : null}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[var(--color-line)] bg-white px-3 py-2">
      <p className="text-[10px] uppercase tracking-wide text-[var(--color-muted)]">{label}</p>
      <p className="font-display text-2xl">{value}</p>
    </div>
  );
}