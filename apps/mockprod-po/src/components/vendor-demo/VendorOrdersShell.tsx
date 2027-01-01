"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { VendorBatchQueueSection } from "@/components/vendor-demo/VendorBatchQueueSection";
import { VendorCheckPills } from "@/components/vendor-demo/VendorCheckPills";
import { VendorFolderTimeline } from "@/components/vendor-demo/VendorFolderTimeline";
import { VENDOR_DEMO_STORAGE_KEY, VENDOR_PRESENTER_KEY } from "@/lib/vendor-demo/constants";
import { OAKMERE_OPERATOR } from "@/lib/vendor-demo/operators";
import { demoTodayLabel, formatDemoDateTime, formatSentLabel } from "@/lib/vendor-demo/dates";
import { buildInitialVendorDemoState } from "@/lib/vendor-demo/fixtures";
import {
  approveBatchClean,
  approveBatchRow,
  approveFollowUp,
  dismissUndo,
  reassignOrderToDana,
  undoReassignToDana,
  resolveReviewIssue,
  retryErp,
  selectOrder,
  undoFollowUp,
} from "@/lib/vendor-demo/reducer";
import { approveBlocked, mergeReviewChips } from "@/lib/vendor-demo/review-checks";
import {
  applyVendorScenario,
  type VendorPresenterScenario,
} from "@/lib/vendor-demo/scenarios";
import type { VendorDemoState, VendorOrder } from "@/lib/vendor-demo/types";
import { vendorById } from "@/lib/vendor-demo/vendors";

const ISSUE_COPY: Record<
  string,
  { title: string; fix: string; tone: "error" | "warn" }
> = {
  wrong_po_match: {
    title: "Reply matched to the wrong PO",
    fix: "Re-link this thread to the open PO or discard the auto-match.",
    tone: "error",
  },
  date_past_job: {
    title: "Promised date threatens the job",
    fix: "Accept the slip and notify production, or request an expedite.",
    tone: "error",
  },
  partial_quantity: {
    title: "Partial quantity confirmed",
    fix: "Approve partial ship or hold for the balance.",
    tone: "warn",
  },
  bounced_email: {
    title: "Follow-up email bounced",
    fix: "Correct the supplier contact and re-send.",
    tone: "error",
  },
  erp_timeout: {
    title: "ERP write timed out",
    fix: "Retry the purchase order update in Global Shop (simulated).",
    tone: "error",
  },
};

const PRESENTER_SCENARIOS: { id: VendorPresenterScenario; label: string }[] = [
  { id: "baseline", label: "Baseline" },
  { id: "inbox-failed", label: "Inbox failed" },
  { id: "wrong-po-match", label: "Wrong PO match" },
  { id: "date-past-job", label: "Date past job" },
  { id: "partial-quantity", label: "Partial quantity" },
  { id: "bounced-email", label: "Bounced email" },
  { id: "erp-timeout", label: "ERP timeout" },
  { id: "batch-queue", label: "Batch PO queue" },
  { id: "supplier-replied-first", label: "Supplier replied first" },
];

function StatusTile({ kind }: { kind: VendorOrder["statusTile"] }) {
  const cls =
    kind === "check"
      ? "bg-[var(--color-success-soft)] text-[var(--color-success)]"
      : kind === "clock"
        ? "bg-[var(--color-gold-soft)] text-[var(--color-ink)]"
        : "bg-[var(--color-error-soft)] text-[var(--color-error)]";
  const label = kind === "check" ? "✓" : kind === "clock" ? "◷" : "!";
  return (
    <span
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-mono-ui text-lg ${cls}`}
      aria-hidden
    >
      {label}
    </span>
  );
}

export function VendorOrdersShell() {
  const [state, setState] = useState<VendorDemoState>(() =>
    buildInitialVendorDemoState(),
  );
  const [presenter, setPresenter] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [followUpEditing, setFollowUpEditing] = useState(false);
  const [followUpDraftPlain, setFollowUpDraftPlain] = useState<string | null>(null);
  const [snoozeMsg, setSnoozeMsg] = useState<string | null>(null);
  const [openFolderId, setOpenFolderId] = useState<string | null>(null);
  const [batchSelectedId, setBatchSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem(VENDOR_DEMO_STORAGE_KEY);
    if (raw) {
      try {
        setState(JSON.parse(raw) as VendorDemoState);
      } catch {
        /* default */
      }
    }
    setPresenter(sessionStorage.getItem(VENDOR_PRESENTER_KEY) === "1");
  }, []);

  useEffect(() => {
    sessionStorage.setItem(VENDOR_DEMO_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    if (!state.undoFollowUpUntil) return;
    const t = setInterval(() => {
      if (new Date() > new Date(state.undoFollowUpUntil!)) {
        setState((s) => dismissUndo(s));
      }
    }, 500);
    return () => clearInterval(t);
  }, [state.undoFollowUpUntil]);

  const selected = useMemo(
    () => state.orders.find((o) => o.id === state.selectedOrderId) ?? null,
    [state.orders, state.selectedOrderId],
  );

  const reviewChips = useMemo(() => {
    if (!selected) return [];
    const merged = mergeReviewChips(selected.reply, selected.reviewIssues);
    for (const c of selected.followUpDraft?.checks ?? []) {
      if (!merged.some((m) => m.id === c.id)) merged.push(c);
    }
    return merged;
  }, [selected]);

  const resetDemo = useCallback(async () => {
    setResetting(true);
    try {
      const res = await fetch("/api/vendor-demo/reset", { method: "POST" });
      const json = (await res.json()) as VendorDemoState;
      setState(res.ok ? json : buildInitialVendorDemoState());
      setFollowUpEditing(false);
      setFollowUpDraftPlain(null);
      setSnoozeMsg(null);
      setOpenFolderId(null);
      setBatchSelectedId(null);
    } finally {
      setResetting(false);
    }
  }, []);

  const togglePresenter = () => {
    const next = !presenter;
    setPresenter(next);
    sessionStorage.setItem(VENDOR_PRESENTER_KEY, next ? "1" : "0");
  };

  const runScenario = (id: VendorPresenterScenario) => {
    const next = applyVendorScenario(id);
    setState(next);
    setFollowUpEditing(false);
    setFollowUpDraftPlain(null);
    if (id === "batch-queue" && next.batchQueue?.[0]) {
      setBatchSelectedId(next.batchQueue[0].id);
    }
  };

  const followUpBlocked = selected
    ? approveBlocked(
        selected.followUpDraft?.checks ?? reviewChips,
        selected.reviewIssues,
      )
    : false;

  const inboxLabel =
    state.inboxConnection === "connected"
      ? "Inbox last checked 2 min ago"
      : "Inbox connection failed — retrying";

  return (
    <div className="vendor-demo-shell space-y-6" data-testid="vendor-orders-shell">
      <header className="flex flex-col gap-4 border-b border-[var(--color-line)] pb-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="font-display text-4xl">Vendor orders</h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Today is {demoTodayLabel()}. No answer in 3 days turns an order red.
          </p>
          <p
            className={`mt-2 font-mono-ui text-xs ${state.inboxConnection === "failed" ? "text-[var(--color-error)]" : "text-[var(--color-muted)]"}`}
            data-testid="vendor-inbox-status"
          >
            {inboxLabel}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2" data-testid="vendor-summary-pills">
          <span className="rounded-full bg-[var(--color-success-soft)] px-3 py-1 font-mono-ui text-xs text-[var(--color-success)]">
            {state.summary.confirmed} confirmed
          </span>
          <span className="rounded-full bg-[var(--color-gold-soft)] px-3 py-1 font-mono-ui text-xs">
            {state.summary.waiting} waiting
          </span>
          <span className="rounded-full bg-[var(--color-gold-soft)] px-3 py-1 font-mono-ui text-xs">
            {state.summary.needsReview} needs review
          </span>
          <span className="rounded-full bg-[var(--color-gold-soft)] px-3 py-1 font-mono-ui text-xs">
            {state.summary.quiet} quiet
          </span>
          <button
            type="button"
            onClick={togglePresenter}
            className={`rounded-full border px-2 py-0.5 font-mono-ui text-[10px] ${presenter ? "border-[var(--color-gold)] bg-[var(--color-gold-soft)]" : "border-[var(--color-line)] bg-white"}`}
          >
            Presentation {presenter ? "on" : "off"}
          </button>
          <button
            type="button"
            disabled={resetting}
            onClick={() => void resetDemo()}
            className="rounded-full border border-[var(--color-line)] bg-white px-3 py-1 font-mono-ui text-[10px]"
            data-testid="vendor-reset-demo"
          >
            {resetting ? "Resetting…" : "Reset demo"}
          </button>
        </div>
      </header>

      {presenter ? (
        <section
          className="rounded-2xl border border-[var(--color-line)] bg-white p-4"
          data-testid="vendor-presenter-launcher"
        >
          <h2 className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
            Presenter — vendor scenarios
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {PRESENTER_SCENARIOS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                className="rounded-lg border border-[var(--color-line)] px-3 py-1.5 text-sm hover:border-[var(--color-gold)]"
                onClick={() => runScenario(id)}
              >
                {label}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,380px)]">
        <div className="space-y-6">
          <ul className="space-y-2" data-testid="vendor-order-list">
            {state.orders.map((order) => {
              const vendor = vendorById(order.vendorId);
              const quiet = order.status === "quiet" || order.status === "bounced";
              const active = order.id === state.selectedOrderId;
              return (
                <li key={order.id}>
                  <button
                    type="button"
                    data-testid={`vendor-row-${order.poNumber}`}
                    onClick={() => setState((s) => selectOrder(s, order.id))}
                    className={`flex w-full gap-3 rounded-xl border px-4 py-3 text-left transition ${
                      quiet
                        ? "border-[var(--color-error)] bg-[var(--color-error-soft)]/40"
                        : "border-[var(--color-line)] bg-white"
                    } ${active ? "ring-2 ring-[var(--color-gold)]" : ""}`}
                  >
                    <StatusTile kind={order.statusTile} />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{vendor.name}</p>
                      <p className="font-mono-ui text-xs text-[var(--color-muted)]">
                        {order.category} · {order.poNumber}
                      </p>
                      <p className="font-mono-ui text-[10px] text-[var(--color-muted)]">
                        {formatSentLabel(order.sentDate)}
                      </p>
                      <p className="mt-2 text-sm">{order.middleText}</p>
                    </div>
                    <div className="shrink-0 text-right text-sm">
                      <p className={quiet ? "font-medium text-[var(--color-error)]" : ""}>
                        {order.statusPrimary}
                      </p>
                      <p
                        className={`font-mono-ui text-xs ${quiet ? "text-[var(--color-error)]" : "text-[var(--color-muted)]"}`}
                      >
                        {order.statusSecondary}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>

          <section data-testid="vendor-folder-cards">
            <h2 className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
              Vendor folders
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {state.orders.map((order) => {
                const v = vendorById(order.vendorId);
                const open = openFolderId === order.id;
                return (
                  <div
                    key={order.id}
                    className="rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] p-4 text-sm"
                  >                    <button
                      type="button"
                      data-testid={`vendor-folder-open-${order.poNumber}`}
                      className="w-full text-left"
                      onClick={() =>
                        setOpenFolderId((id) => (id === order.id ? null : order.id))
                      }
                    >
                      <p className="font-medium">{v.name}</p>
                      <p className="text-[10px] uppercase tracking-wide text-[var(--color-muted)]">
                        {v.tagline}
                      </p>
                      <p className="mt-1 font-mono-ui text-[10px] text-[var(--color-muted)]">
                        {v.folderPath}
                      </p>
                      <p className="mt-2 font-mono-ui text-xs">{order.poNumber}</p>
                      <p className="text-[var(--color-muted)]">{order.orderEmailSubject}</p>
                    </button>
                    {open ? <VendorFolderTimeline order={order} /> : null}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="space-y-4" data-testid="vendor-right-panel">
          {selected ? (
            <>
              {selected.draftCancelledNotice ? (
                <p
                  className="rounded-lg border border-[var(--color-gold)] bg-[var(--color-gold-soft)] px-3 py-2 text-sm"
                  data-testid="vendor-draft-cancelled"
                >
                  {selected.draftCancelledNotice}
                </p>
              ) : null}

              {reviewChips.length > 0 ? (
                <div data-testid="vendor-review-checks">
                  <VendorCheckPills chips={reviewChips} />
                </div>
              ) : null}

              {selected.reviewIssues.includes("partial_quantity") ? (
                <div
                  data-testid="vendor-issue-banner"
                  className="rounded-xl border border-[var(--color-gold)] bg-[var(--color-gold-soft)] px-4 py-3 text-sm"
                >
                  <p className="font-medium">{ISSUE_COPY.partial_quantity.title}</p>
                  <p className="mt-1 text-[var(--color-muted)]">
                    {vendorById(selected.vendorId).contactName},{" "}
                    {vendorById(selected.vendorId).name} confirmed 400 of 500; balance
                    ships Monday, Jan 19.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="demo-cta rounded-lg px-3 py-1.5 text-sm"
                      data-testid="vendor-fix-accept-partial"
                      onClick={() =>
                        setState((s) =>
                          resolveReviewIssue(s, selected.id, "accept-partial"),
                        )
                      }
                    >
                      Accept 400 now, balance Jan 19
                    </button>
                    <button
                      type="button"
                      className="rounded-lg border border-[var(--color-line)] bg-white px-3 py-1.5 text-sm"
                      data-testid="vendor-fix-hold-full"
                      onClick={() =>
                        setState((s) => resolveReviewIssue(s, selected.id, "hold-full"))
                      }
                    >
                      Hold for full quantity
                    </button>
                  </div>
                </div>
              ) : null}

              {selected.reviewIssues.filter((i) => i !== "partial_quantity").length > 0 ? (
                <div
                  data-testid="vendor-issue-banner"
                  className="rounded-xl border border-[var(--color-error)] bg-[var(--color-error-soft)] px-4 py-3 text-sm"
                >
                  {selected.reviewIssues
                    .filter((i) => i !== "partial_quantity")
                    .map((issue) => {
                      const copy = ISSUE_COPY[issue];
                      return (
                        <div key={issue}>
                          <p className="font-medium">{copy.title}</p>
                          <p className="mt-1 text-[var(--color-muted)]">{copy.fix}</p>
                          {issue === "wrong_po_match" ? (
                            <button
                              type="button"
                              className="mt-2 text-sm underline"
                              data-testid="vendor-fix-rematch"
                              onClick={() =>
                                setState((s) =>
                                  resolveReviewIssue(s, selected.id, "rematch"),
                                )
                              }
                            >
                              Re-link to {selected.poNumber}
                            </button>
                          ) : null}
                          {issue === "date_past_job" ? (
                            <button
                              type="button"
                              className="mt-2 text-sm underline"
                              data-testid="vendor-fix-accept"
                              onClick={() =>
                                setState((s) => resolveReviewIssue(s, selected.id, "accept"))
                              }
                            >
                              Accept and write ERP
                            </button>
                          ) : null}
                          {issue === "bounced_email" ? (
                            <button
                              type="button"
                              className="mt-2 text-sm underline"
                              data-testid="vendor-fix-email"
                              onClick={() =>
                                setState((s) =>
                                  resolveReviewIssue(s, selected.id, "fix-email"),
                                )
                              }
                            >
                              Update contact
                            </button>
                          ) : null}
                          {issue === "erp_timeout" ? (
                            <button
                              type="button"
                              className="mt-2 text-sm underline"
                              data-testid="vendor-erp-retry"
                              onClick={() => setState((s) => retryErp(s, selected.id))}
                            >
                              Retry safely
                            </button>
                          ) : null}
                        </div>
                      );
                    })}
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-2 font-mono-ui text-xs text-[var(--color-muted)]">
                <span data-testid="vendor-assignment">
                  Assigned to {selected.assignedToName} ({selected.assignedToEmail})
                </span>
                {selected.reassignedToDana ? (
                  <span data-testid="vendor-reassign-status">
                    Reassigned to {OAKMERE_OPERATOR.name} ·{" "}
                    <button
                      type="button"
                      className="underline"
                      data-testid="vendor-reassign-undo"
                      onClick={() =>
                        setState((s) => undoReassignToDana(s, selected.id))
                      }
                    >
                      Undo
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    className="underline"
                    data-testid="vendor-reassign"
                    onClick={() => setState((s) => reassignOrderToDana(s, selected.id))}
                  >
                    Alex is out today → reassign to Dana
                  </button>
                )}
              </div>

              {selected.followUpDraft ? (
                <div
                  className="rounded-2xl border border-[var(--color-line)] bg-white p-5 shadow-lg"
                  data-testid="vendor-follow-up-panel"
                >
                  <h2 className="font-display text-2xl">Follow-up</h2>
                  <p className="mt-1 font-mono-ui text-xs text-[var(--color-muted)]">
                    Written by AI · {(selected.followUpDraft.aiReadMs / 1000).toFixed(1)} s
                  </p>
                  <div className="mt-4 space-y-2 text-sm">
                    <p>
                      <span className="text-[var(--color-muted)]">To </span>
                      {selected.followUpDraft.toName}, {selected.followUpDraft.company}
                    </p>
                    <p className="font-medium">{selected.followUpDraft.subject}</p>
                    {followUpEditing ? (
                      <textarea
                        className="field-input mt-2 w-full text-sm"
                        rows={8}
                        value={
                          followUpDraftPlain ?? selected.followUpDraft.bodyPlain
                        }
                        onChange={(e) => setFollowUpDraftPlain(e.target.value)}
                        data-testid="vendor-follow-up-edit"
                      />
                    ) : (
                      <div
                        className="max-h-48 overflow-y-auto rounded-lg border border-[var(--color-line)] bg-[var(--color-paper)] p-3 text-sm leading-relaxed"
                        data-testid="vendor-follow-up-body"
                        dangerouslySetInnerHTML={{
                          __html: selected.followUpDraft.bodyHtml,
                        }}
                      />
                    )}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="text-sm underline"
                      data-testid="vendor-follow-up-edit-toggle"
                      onClick={() => setFollowUpEditing((v) => !v)}
                    >
                      {followUpEditing ? "Done editing" : "Edit"}
                    </button>
                    <button
                      type="button"
                      className="text-sm underline"
                      onClick={() => setSnoozeMsg("Snoozed until tomorrow 8 a.m.")}
                    >
                      Snooze
                    </button>
                    <button
                      type="button"
                      className="text-sm underline"
                      data-testid="vendor-follow-up-discard"
                      onClick={() =>
                        setState((s) => ({
                          ...s,
                          orders: s.orders.map((o) =>
                            o.id === selected.id ? { ...o, followUpDraft: null } : o,
                          ),
                        }))
                      }
                    >
                      Discard
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={followUpBlocked}
                    data-testid="vendor-follow-up-approve"
                    className="demo-cta mt-6 w-full rounded-xl py-3 font-medium disabled:opacity-50"
                    onClick={() => setState((s) => approveFollowUp(s))}
                  >
                    Approve
                  </button>
                  {snoozeMsg ? (
                    <p className="mt-2 text-xs text-[var(--color-muted)]">{snoozeMsg}</p>
                  ) : null}
                </div>
              ) : null}

              {selected.reply && !selected.followUpDraft ? (
                <div
                  className="rounded-2xl border border-[var(--color-line)] bg-white p-5"
                  data-testid="vendor-reply-review"
                >
                  <h2 className="font-display text-xl">Supplier reply</h2>
                  <div className="mt-3 grid gap-3 lg:grid-cols-2">
                    <div className="rounded-lg bg-[var(--color-paper)] p-3 text-xs">
                      <p className="font-mono-ui text-[10px] uppercase text-[var(--color-muted)]">
                        Original
                      </p>
                      <pre className="mt-2 whitespace-pre-wrap font-sans">
                        {selected.reply.bodyText}
                      </pre>
                    </div>
                    <div className="text-sm">
                      <p className="font-mono-ui text-[10px] uppercase text-[var(--color-muted)]">
                        Extracted
                      </p>
                      <ul className="mt-2 space-y-1" data-testid="vendor-reply-extracted">
                        <li>
                          Dispatch: {selected.reply.extracted.promisedDispatchDate ?? "—"}
                        </li>
                        <li>
                          Delivery: {selected.reply.extracted.promisedDeliveryDate ?? "—"}
                        </li>
                        <li>Carrier: {selected.reply.extracted.carrier ?? "—"}</li>
                        <li>
                          Tracking: {selected.reply.extracted.tracking ?? "—"}
                        </li>
                        <li>
                          Qty: {selected.reply.extracted.quantityConfirmed ?? "—"} /{" "}
                          {selected.reply.extracted.quantityOrdered}
                        </li>
                      </ul>
                      <p className="mt-2 font-mono-ui text-xs text-[var(--color-muted)]">
                        {selected.reply.extracted.interpretation.replace(/_/g, " ")}
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}


              {selected.erpWriteStatus !== "idle" ||
              selected.status === "confirmed" ||
              selected.reviewIssues.includes("date_past_job") ? (
                <div
                  data-testid="vendor-erp-preview"
                  className={`rounded-xl border p-4 text-sm ${
                    selected.erpWriteStatus === "failed"
                      ? "border-[var(--color-error)] bg-[var(--color-error-soft)]/40"
                      : "border-[var(--color-line)] bg-[var(--color-surface)]"
                  }`}
                >
                  <p className="font-mono-ui text-xs uppercase text-[var(--color-muted)]">
                    ERP purchase order update
                  </p>
                  <p className="mt-2 font-medium">Global Shop Solutions (simulated)</p>
                  <p className="mt-1 font-mono-ui text-xs">
                    Vendor PO {selected.poNumber} · field PO_SHIP_DATE
                  </p>
                  {selected.erpWriteStatus === "synced" ? (
                    <p
                      className="mt-2 text-sm text-[var(--color-success)]"
                      data-testid="vendor-erp-result"
                    >
                      {selected.erpWriteDetail
                        ? `Written — ${selected.erpWriteDetail}`
                        : `Written — confirmed ship ${selected.erpConfirmedShipDate ?? "—"}`}
                      {selected.erpLastWriteAt
                        ? ` · ${formatDemoDateTime(selected.erpLastWriteAt)}`
                        : ""}
                    </p>
                  ) : null}
                  {selected.erpWriteStatus === "failed" ? (
                    <p className="mt-2 text-sm text-[var(--color-error)]">
                      Not saved — connection timed out (retry available)
                    </p>
                  ) : null}
                  {selected.erpWriteStatus === "idle" && selected.status === "confirmed" ? (
                    <p className="mt-2 text-xs text-[var(--color-muted)]">
                      Preview — confirmed ship written after acceptance
                    </p>
                  ) : null}
                </div>
              ) : null}
            </>
          ) : (
            <p className="text-[var(--color-muted)]">Select a vendor order.</p>
          )}
        </aside>
      </div>

      {state.batchQueue ? (
        <VendorBatchQueueSection
          queue={state.batchQueue}
          selectedId={batchSelectedId}
          onSelectRow={setBatchSelectedId}
          onApproveRow={(id) => setState((s) => approveBatchRow(s, id))}
          onBulkApprove={() => setState((s) => approveBatchClean(s))}
        />
      ) : null}

      {state.undoFollowUpUntil ? (
        <div
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border bg-white px-4 py-2 text-sm shadow-lg"
          data-testid="vendor-follow-up-undo"
        >
          Follow-up sent.{" "}
          <button type="button" className="underline" onClick={() => setState((s) => undoFollowUp(s))}>
            Undo
          </button>
        </div>
      ) : null}
    </div>
  );
}
