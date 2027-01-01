"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { demoTodayLabel, formatSentLabel } from "@/lib/vendor-demo/dates";
import { VENDOR_DEMO_STORAGE_KEY, VENDOR_PRESENTER_KEY } from "@/lib/vendor-demo/constants";
import { buildInitialVendorDemoState } from "@/lib/vendor-demo/fixtures";
import {
  approveFollowUp,
  dismissUndo,
  resolveReviewIssue,
  retryErp,
  selectOrder,
  undoFollowUp,
} from "@/lib/vendor-demo/reducer";
import {
  applyVendorScenario,
  type VendorPresenterScenario,
} from "@/lib/vendor-demo/scenarios";
import { vendorById } from "@/lib/vendor-demo/vendors";
import type { VendorDemoState, VendorOrder } from "@/lib/vendor-demo/types";
import { VendorCheckPills } from "@/components/vendor-demo/VendorCheckPills";

const ISSUE_COPY: Record<string, { title: string; fix: string }> = {
  wrong_po_match: {
    title: "Reply matched to the wrong PO",
    fix: "Re-link this thread to PO-45207 or discard the auto-match.",
  },
  date_past_job: {
    title: "Promised date threatens the job",
    fix: "Accept the slip and notify production, or request an expedite.",
  },
  partial_quantity: {
    title: "Partial quantity confirmed",
    fix: "Approve partial ship or hold for the balance.",
  },
  bounced_email: {
    title: "Follow-up email bounced",
    fix: "Correct the supplier contact and re-send.",
  },
  erp_timeout: {
    title: "ERP write timed out",
    fix: "Retry the purchase order update in Global Shop (simulated).",
  },
};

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
  const [draftBody, setDraftBody] = useState<string | null>(null);
  const [snoozeMsg, setSnoozeMsg] = useState<string | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem(VENDOR_DEMO_STORAGE_KEY);
    if (raw) {
      try {
        setState(JSON.parse(raw) as VendorDemoState);
      } catch {
        /* use default */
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

  const resetDemo = useCallback(async () => {
    setResetting(true);
    try {
      const res = await fetch("/api/vendor-demo/reset", { method: "POST" });
      const json = (await res.json()) as VendorDemoState;
      if (res.ok) setState(json);
      else setState(buildInitialVendorDemoState());
      setDraftBody(null);
      setSnoozeMsg(null);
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
    setState(applyVendorScenario(id));
    setDraftBody(null);
  };

  const followUpBlocked =
    selected?.followUpDraft?.checks.some((c) => c.status === "fail") ?? false;

  const inboxLabel =
    state.inboxConnection === "connected"
      ? `Inbox last checked 2 min ago`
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
            className={`mt-2 font-mono-ui text-xs ${
              state.inboxConnection === "failed"
                ? "text-[var(--color-error)]"
                : "text-[var(--color-muted)]"
            }`}
            data-testid="vendor-inbox-status"
          >
            {inboxLabel}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[var(--color-success-soft)] px-3 py-1 font-mono-ui text-xs text-[var(--color-success)]">
            {state.summary.confirmed} confirmed
          </span>
          <span className="rounded-full bg-[var(--color-gold-soft)] px-3 py-1 font-mono-ui text-xs">
            {state.summary.quiet} quiet
          </span>
          <button
            type="button"
            onClick={togglePresenter}
            className={`rounded-full border px-2 py-0.5 font-mono-ui text-[10px] ${
              presenter
                ? "border-[var(--color-gold)] bg-[var(--color-gold-soft)]"
                : "border-[var(--color-line)] bg-white"
            }`}
          >
            Presentation {presenter ? "on" : "off"}
          </button>
          <button
            type="button"
            disabled={resetting}
            onClick={() => void resetDemo()}
            className="rounded-full border border-[var(--color-line)] bg-white px-3 py-1 font-mono-ui text-[10px] hover:text-[var(--color-ink)]"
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
            {(
              [
                ["baseline", "Baseline"],
                ["inbox-failed", "Inbox failed"],
                ["wrong-po-match", "Wrong PO match"],
                ["date-past-job", "Date past job"],
                ["partial-quantity", "Partial quantity"],
                ["bounced-email", "Bounced email"],
                ["erp-timeout", "ERP timeout"],
                ["batch-queue", "Batch PO queue"],
              ] as const
            ).map(([id, label]) => (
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
                      <p className="mt-2 text-sm text-[var(--color-ink)]">{order.middleText}</p>
                    </div>
                    <div className="shrink-0 text-right text-sm">
                      <p
                        className={
                          quiet ? "font-medium text-[var(--color-error)]" : ""
                        }
                      >
                        {order.statusPrimary}
                      </p>
                      <p
                        className={`font-mono-ui text-xs ${
                          quiet ? "text-[var(--color-error)]" : "text-[var(--color-muted)]"
                        }`}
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
                return (
                  <div
                    key={order.id}
                    className="rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] p-4 text-sm"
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
                    {order.confirmationSnippet ? (
                      <p className="mt-1 text-xs text-[var(--color-success)]">
                        {order.confirmationSnippet}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="space-y-4" data-testid="vendor-right-panel">
          {selected ? (
            <>
              {selected.reviewIssues.length > 0 ? (
                <div
                  data-testid="vendor-issue-banner"
                  className="rounded-xl border border-[var(--color-error)] bg-[var(--color-error-soft)] px-4 py-3 text-sm"
                >
                  {selected.reviewIssues.map((issue) => {
                    const copy = ISSUE_COPY[issue];
                    return (
                      <div key={issue}>
                        <p className="font-medium text-[var(--color-error)]">{copy.title}</p>
                        <p className="mt-1 text-[var(--color-muted)]">{copy.fix}</p>
                        {issue === "wrong_po_match" ? (
                          <button
                            type="button"
                            className="mt-2 text-sm underline"
                            onClick={() =>
                              setState((s) =>
                                resolveReviewIssue(s, selected.id, "rematch"),
                              )
                            }
                          >
                            Re-link to {selected.poNumber}
                          </button>
                        ) : null}
                        {issue === "date_past_job" || issue === "partial_quantity" ? (
                          <button
                            type="button"
                            className="mt-2 text-sm underline"
                            onClick={() =>
                              setState((s) =>
                                resolveReviewIssue(s, selected.id, "accept"),
                              )
                            }
                          >
                            Accept and write ERP
                          </button>
                        ) : null}
                        {issue === "bounced_email" ? (
                          <button
                            type="button"
                            className="mt-2 text-sm underline"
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
                            onClick={() =>
                              setState((s) => retryErp(s, selected.id))
                            }
                          >
                            Retry safely
                          </button>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ) : null}

              <p className="font-mono-ui text-xs text-[var(--color-muted)]">
                Assigned to {selected.assignedToEmail}
              </p>

              {selected.followUpDraft ? (
                <div
                  className="rounded-2xl border border-[var(--color-line)] bg-white p-5 shadow-lg"
                  data-testid="vendor-follow-up-panel"
                >
                  <h2 className="font-display text-2xl">Follow-up</h2>
                  <p className="mt-1 font-mono-ui text-xs text-[var(--color-muted)]">
                    Written by AI · {(selected.followUpDraft.aiReadMs / 1000).toFixed(1)} s
                  </p>
                  <div className="mt-4">
                    <VendorCheckPills chips={selected.followUpDraft.checks} />
                  </div>
                  <div className="mt-4 space-y-2 text-sm">
                    <p>
                      <span className="text-[var(--color-muted)]">To </span>
                      {selected.followUpDraft.toName}, {selected.followUpDraft.company}
                    </p>
                    <p className="font-medium">{selected.followUpDraft.subject}</p>
                    <div
                      className="max-h-48 overflow-y-auto rounded-lg border border-[var(--color-line)] bg-[var(--color-paper)] p-3 text-sm leading-relaxed"
                      data-testid="vendor-follow-up-body"
                      dangerouslySetInnerHTML={{
                        __html:
                          draftBody !== null
                            ? draftBody.replace(/\n/g, "<br/>")
                            : selected.followUpDraft.bodyHtml,
                      }}
                    />
                    <textarea
                      className="field-input mt-2 w-full text-xs"
                      rows={4}
                      defaultValue={selected.followUpDraft.bodyPlain}
                      onChange={(e) => setDraftBody(e.target.value)}
                      data-testid="vendor-follow-up-edit"
                    />
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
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
                      <ul className="mt-2 space-y-1">
                        <li>
                          Dispatch:{" "}
                          {selected.reply.extracted.promisedDispatchDate ?? "—"}
                        </li>
                        <li>
                          Delivery:{" "}
                          {selected.reply.extracted.promisedDeliveryDate ?? "—"}
                        </li>
                        <li>Carrier: {selected.reply.extracted.carrier ?? "—"}</li>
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

              {selected.erpWriteStatus !== "idle" || selected.status === "confirmed" ? (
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
                    Vendor PO {selected.poNumber} · confirmed ship{" "}
                    {selected.erpConfirmedShipDate ?? "—"}
                  </p>
                  <p className="mt-2 text-xs text-[var(--color-muted)]">
                    {selected.erpWriteStatus === "failed"
                      ? "Not saved — connection timed out (retry available)"
                      : "Preview — writes when you accept the confirmation"}
                  </p>
                </div>
              ) : null}
            </>
          ) : (
            <p className="text-[var(--color-muted)]">Select a vendor order.</p>
          )}
        </aside>
      </div>

      {state.batchQueue ? (
        <section
          className="rounded-2xl border border-[var(--color-gold)] bg-white p-6"
          data-testid="vendor-batch-queue"
        >
          <h2 className="font-display text-2xl">Batch supplier PO review</h2>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            {state.batchQueue.filter((b) => b.checksPass).length} ready ·{" "}
            {state.batchQueue.filter((b) => !b.checksPass).length} exceptions
          </p>
          <ul className="mt-4 space-y-2">
            {state.batchQueue.map((b) => (
              <li
                key={b.id}
                className={`rounded-lg border px-3 py-2 text-sm ${
                  b.checksPass
                    ? "border-[var(--color-line)]"
                    : "border-[var(--color-error)] bg-[var(--color-error-soft)]/30"
                }`}
              >
                <span className="font-medium">{b.vendorName}</span> · {b.poNumber} —{" "}
                {b.lineSummary}
                {!b.attachmentOk ? (
                  <p className="text-xs text-[var(--color-error)]">{b.exceptionReason}</p>
                ) : null}
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="demo-cta mt-4 rounded-lg px-4 py-2 text-sm"
            data-testid="vendor-batch-approve-clean"
            onClick={() => setState((s) => ({ ...s, batchQueue: null }))}
          >
            Approve {state.batchQueue.filter((b) => b.checksPass).length} without
            exceptions
          </button>
        </section>
      ) : null}

      {state.undoFollowUpUntil ? (
        <div
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border bg-white px-4 py-2 text-sm shadow-lg"
          data-testid="vendor-follow-up-undo"
        >
          Follow-up sent.{" "}
          <button
            type="button"
            className="underline"
            onClick={() => setState((s) => undoFollowUp(s))}
          >
            Undo
          </button>
        </div>
      ) : null}
    </div>
  );
}