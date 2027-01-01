"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CarrierCard } from "@/components/shipping-demo/CarrierCard";
import {
  buildBookingConfirmationEmail,
  buildCustomerShipNoticeEmail,
} from "@/lib/shipping-demo/email-bodies";
import { OAKMERE_OPERATOR } from "@/lib/vendor-demo/operators";
import { SHIPPING_CARRIERS } from "@/lib/shipping-demo/carriers";
import { SHIPPING_DEMO_STORAGE_KEY, SHIPPING_PRESENTER_KEY } from "@/lib/shipping-demo/constants";
import {
  demoTodayLabel,
  formatDemoDate,
  formatDemoDateTime,
  SHIPPING_DEMO_ERP_WRITE_AT,
} from "@/lib/shipping-demo/dates";
import { buildInitialShippingDemoState, shipmentById } from "@/lib/shipping-demo/fixtures";
import {
  approveAndSendQuotes,
  approveBookingConfirmation,
  approveClarifyingReply,
  approveCustomerShipNotice,
  applyWeightFromPackingList,
  canApproveSend,
  commitErpBooking,
  quoteComparisonRows,
  retryErpBooking,
  selectBookingCarrier,
  selectShipment,
  setManualWeight,
} from "@/lib/shipping-demo/reducer";
import {
  applyShippingScenario,
  type ShippingPresenterScenario,
} from "@/lib/shipping-demo/scenarios";
import type { Shipment, ShippingDemoState } from "@/lib/shipping-demo/types";

const PRESENTER: { id: ShippingPresenterScenario; label: string }[] = [
  { id: "baseline", label: "Baseline" },
  { id: "missing-transit", label: "No transit in quote" },
  { id: "address-bad-zip", label: "Bad ZIP" },
  { id: "pickup-change", label: "Pickup moved" },
  { id: "duplicate-quote", label: "Duplicate request" },
  { id: "erp-timeout", label: "ERP timeout" },
];

function ShipmentStatusPill({ pill }: { pill: Shipment["cardPill"] }) {
  const label =
    pill === "to_approve"
      ? "To approve"
      : pill === "no_weight"
        ? "No weight"
        : pill === "ready"
          ? "Ready"
          : pill === "quotes_in"
            ? "Quotes in"
            : "Booked";
  const cls =
    pill === "to_approve" || pill === "no_weight"
      ? "bg-[var(--color-gold-soft)] text-[var(--color-ink)] border-[var(--color-gold)]/50"
      : pill === "quotes_in" || pill === "booked"
        ? "bg-[var(--color-success-soft)] text-[var(--color-success)] border-[var(--color-success)]/40"
        : "bg-[var(--color-surface-soft)] text-[var(--color-muted)] border-[var(--color-border)]";
  return (
    <span className={`mb-2 inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${cls}`}>
      {label}
    </span>
  );
}

export function ShippingQuotesShell() {
  const [state, setState] = useState<ShippingDemoState>(() => buildInitialShippingDemoState());
  const [presenter, setPresenter] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [toneOpen, setToneOpen] = useState(false);
  const [weightInput, setWeightInput] = useState("");

  useEffect(() => {
    const raw = sessionStorage.getItem(SHIPPING_DEMO_STORAGE_KEY);
    if (raw) {
      try {
        setState(JSON.parse(raw) as ShippingDemoState);
      } catch {
        /* */
      }
    }
    setPresenter(sessionStorage.getItem(SHIPPING_PRESENTER_KEY) === "1");
  }, []);

  useEffect(() => {
    sessionStorage.setItem(SHIPPING_DEMO_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const selected = useMemo(
    () => shipmentById(state, state.selectedShipmentId),
    [state],
  );

  const carrierCount = SHIPPING_CARRIERS.length;
  const quoteRows = useMemo(
    () => (selected ? quoteComparisonRows(state, selected.id) : []),
    [state, selected],
  );

  const resetDemo = useCallback(async () => {
    setResetting(true);
    try {
      const res = await fetch("/api/shipping-demo/reset", { method: "POST" });
      if (res.ok) setState((await res.json()) as ShippingDemoState);
      else setState(buildInitialShippingDemoState());
    } catch {
      setState(buildInitialShippingDemoState());
    } finally {
      setResetting(false);
      setWeightInput("");
    }
  }, []);

  const runScenario = (id: ShippingPresenterScenario) => {
    setState(applyShippingScenario(id));
    setWeightInput("");
  };

  const showReplyCards =
    selected &&
    (selected.phase === "quotes_sent" || selected.phase === "comparing");
  const showRateTable =
    selected && selected.phase === "comparing" && quoteRows.length > 0;
  const cheapestMisses = quoteRows.some((r) => r.bestRate && r.missesNeedBy);

  const approveDisabled = !selected || !canApproveSend(state, selected.id);

  const bookingCarrierId = selected?.selectedBookingCarrierId;
  const bookingMail =
    selected && bookingCarrierId
      ? buildBookingConfirmationEmail(selected, bookingCarrierId)
      : null;
  const customerMail =
    selected && bookingCarrierId
      ? buildCustomerShipNoticeEmail(selected, bookingCarrierId)
      : null;

  return (
    <div className="shipping-demo-shell mx-auto max-w-[1440px] px-6 py-3" data-testid="shipping-quotes-page">
      <header className="mb-4 flex flex-wrap items-start justify-between gap-4 border-b border-[var(--color-border)] pb-3">
        <div>
          <p className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
            {demoTodayLabel()} · Oakmere Industrial
          </p>
          <h1 className="font-display text-3xl text-[var(--color-ink)]">Ready to ship</h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]" data-testid="shipping-subtitle">
            {state.shipments.length} shipments, {carrierCount} carriers
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="demo-cta-secondary rounded-lg px-3 py-2 text-sm"
            onClick={() => setToneOpen(true)}
            data-testid="shipping-tone-samples"
          >
            Dana&apos;s email tone
          </button>
          <button
            type="button"
            className="demo-cta-secondary rounded-lg px-3 py-2 text-sm"
            onClick={() => {
              const n = !presenter;
              setPresenter(n);
              sessionStorage.setItem(SHIPPING_PRESENTER_KEY, n ? "1" : "0");
            }}
          >
            {presenter ? "Hide" : "Presentation"} scenarios
          </button>
          <button
            type="button"
            className="demo-cta-secondary rounded-lg px-3 py-2 text-sm"
            onClick={resetDemo}
            disabled={resetting}
            data-testid="shipping-reset-demo"
          >
            {resetting ? "Resetting…" : "Reset demo"}
          </button>
          <Link href="/shipping-quotes/outbox" className="demo-cta-secondary rounded-lg px-3 py-2 text-sm">
            Outbox ({state.outbox.length})
          </Link>
        </div>
      </header>

      {presenter && (
        <div className="mb-4 flex flex-wrap gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-3">
          {PRESENTER.map((s) => (
            <button
              key={s.id}
              type="button"
              className="rounded-full border border-[var(--color-border)] bg-white px-3 py-1 text-xs"
              onClick={() => runScenario(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}

      {state.banner && (
        <div
          className={`mb-4 rounded-lg border px-4 py-3 text-sm ${
            state.banner.tone === "error"
              ? "border-[var(--color-error)] bg-[var(--color-error-soft)]"
              : state.banner.tone === "warn"
                ? "border-[var(--color-gold)] bg-[var(--color-gold-soft)]"
                : "border-[var(--color-border)] bg-[var(--color-surface-soft)]"
          }`}
          data-testid="shipping-banner"
        >
          <strong>{state.banner.title}</strong>
          <p className="mt-1 text-[var(--color-muted)]">{state.banner.detail}</p>
        </div>
      )}

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5" data-testid="shipping-card-row">
        {state.shipments.map((s) => {
          const active = s.id === state.selectedShipmentId;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setState((st) => selectShipment(st, s.id))}
              className={`rounded-xl border p-4 text-left transition ${
                active
                  ? "border-[var(--color-success)] bg-white shadow-sm"
                  : "border-[var(--color-border)] bg-white hover:border-[var(--color-ink)]/20"
              }`}
              data-testid={`shipping-card-${s.soNumber}`}
            >
              <ShipmentStatusPill pill={s.cardPill} />
              <div className="font-medium text-[var(--color-ink)]">{s.customerName}</div>
              <p className="mt-1 text-xs text-[var(--color-muted)]">{s.whatWhere}</p>
              <p className="mt-2 font-mono-ui text-xs text-[var(--color-ink)]">{s.soNumber}</p>
            </button>
          );
        })}
      </div>

      {selected && (
        <>
          <section
            className="mb-6 grid gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4 lg:grid-cols-[1fr_auto]"
            data-testid="shipping-detail-strip"
          >
            <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="text-[var(--color-muted)]">Size</dt>
                <dd>{selected.palletsLabel}</dd>
              </div>
              <div>
                <dt className="text-[var(--color-muted)]">Weight</dt>
                <dd>
                  {selected.weightLb != null
                    ? `${selected.weightLb.toLocaleString()} lb Total`
                    : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--color-muted)]">Address</dt>
                <dd>{selected.shipToLine}</dd>
              </div>
              <div>
                <dt className="text-[var(--color-muted)]">Leaves</dt>
                <dd>{selected.leavesLabel}</dd>
              </div>
            </dl>
            {selected.phase === "quote_drafts" && (
              <button
                type="button"
                disabled={approveDisabled}
                className="demo-cta self-end rounded-lg px-6 py-3 text-sm font-medium disabled:opacity-40"
                onClick={() => setState((st) => approveAndSendQuotes(st, selected.id))}
                data-testid="shipping-approve-send"
              >
                Approve and send {SHIPPING_CARRIERS.length}
              </button>
            )}
          </section>

          {selected.cardPill === "no_weight" && selected.weightLb == null && (
            <div
              className="mb-4 rounded-xl border border-[var(--color-gold)] bg-[var(--color-gold-soft)] px-4 py-3"
              data-testid="shipping-missing-weight"
            >
              <p className="text-sm font-medium">Weight missing — never guessed in drafts</p>
              <p className="mt-1 text-sm text-[var(--color-muted)]">
                Enter weight or pull totals from the ERP packing list before approving sends.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="demo-cta-secondary rounded-lg px-3 py-2 text-sm"
                  onClick={() =>
                    setState((st) => openPacking(st, selected.id))
                  }
                  data-testid="shipping-open-packing"
                >
                  View packing list
                </button>
                <button
                  type="button"
                  className="demo-cta rounded-lg px-3 py-2 text-sm"
                  onClick={() =>
                    setState((st) => applyWeightFromPackingList(st, selected.id))
                  }
                  data-testid="shipping-apply-packing-weight"
                >
                  Use ERP packing list weight
                </button>
                <label className="flex items-center gap-2 text-sm">
                  <span className="text-[var(--color-muted)]">Manual</span>
                  <input
                    type="number"
                    className="w-24 rounded border border-[var(--color-border)] px-2 py-1"
                    value={weightInput}
                    onChange={(e) => setWeightInput(e.target.value)}
                    data-testid="shipping-weight-input"
                  />
                  <button
                    type="button"
                    className="demo-cta-secondary rounded-lg px-2 py-1 text-xs"
                    onClick={() => {
                      const lb = Number(weightInput);
                      if (lb > 0) setState((st) => setManualWeight(st, selected.id, lb));
                    }}
                  >
                    Apply
                  </button>
                </label>
              </div>
            </div>
          )}

          {state.showPackingListForShipmentId === selected.id && (
            <div
              className="mb-6 rounded-xl border border-[var(--color-border)] bg-white p-4"
              data-testid="shipping-packing-doc"
            >
              <h3 className="font-display text-lg">{selected.docs.packingList.title}</h3>
              <pre className="mt-2 whitespace-pre-wrap font-mono-ui text-xs text-[var(--color-ink)]">
                {selected.docs.packingList.body}
              </pre>
            </div>
          )}

          <div className="mb-4 flex gap-2 text-xs">
            <DocChip label="Sales order" doc={selected.docs.salesOrder} />
            <DocChip label="Packing list" doc={selected.docs.packingList} />
            <DocChip label="Delivery req" doc={selected.docs.deliveryReq} />
          </div>

          {showRateTable && (
            <section
              className="mb-6 rounded-xl border border-[var(--color-border)] bg-white p-4"
              data-testid="shipping-rate-table"
            >
              <h2 className="font-display text-xl">Rate comparison</h2>
              <p className="text-sm text-[var(--color-muted)]">
                Customer need-by {formatDemoDate(selected.needByDate)}
              </p>
              {cheapestMisses && (
                <p
                  className="mt-2 rounded-xl border border-[var(--color-gold)] bg-[var(--color-gold-soft)] px-4 py-3 text-sm"
                  data-testid="shipping-needby-warning"
                >
                  Lowest rate (Lakeshore LTL) delivers after the need-by date — compare transit
                  before booking.
                </p>
              )}
              <table className="mt-3 w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border)] text-left text-xs text-[var(--color-muted)]">
                    <th className="py-2 pr-3">Carrier</th>
                    <th className="py-2 pr-3">Rate</th>
                    <th className="py-2 pr-3">Transit</th>
                    <th className="py-2 pr-3">Pickup</th>
                    <th className="py-2 pr-3">Accessorials</th>
                    <th className="py-2 pr-3">Delivery</th>
                    <th className="py-2 pr-3">vs need-by</th>
                    <th className="py-2">Pick</th>
                  </tr>
                </thead>
                <tbody>
                  {quoteRows.map((r) => (
                    <tr
                      key={r.carrierId}
                      className={`border-b border-[var(--color-border)] ${
                        r.bestValue ? "bg-[var(--color-success-soft)]/50" : ""
                      }`}
                      data-testid={`shipping-rate-row-${r.carrierId}`}
                    >
                      <td className="py-2 pr-3">
                        {r.carrierName}
                        {r.bestRate && (
                          <span className="ml-1 rounded bg-[var(--color-success-soft)] px-1.5 font-mono-ui text-[10px] text-[var(--color-success)]">
                            lowest rate
                          </span>
                        )}
                        {r.bestValue && (
                          <span className="ml-1 rounded bg-[var(--color-success-soft)] px-1.5 font-mono-ui text-[10px] text-[var(--color-success)]">
                            best value
                          </span>
                        )}
                      </td>
                      <td className="py-2 pr-3">${((r.rateUsd ?? 0) / 100).toLocaleString()}</td>
                      <td className="py-2 pr-3">{r.transitDays ?? "—"}d</td>
                      <td className="py-2 pr-3">{formatDemoDate(r.pickupDate)}</td>
                      <td className="py-2 pr-3 text-xs">
                        {r.accessorials.length ? r.accessorials.join(", ") : "—"}
                      </td>
                      <td className="py-2 pr-3">{formatDemoDate(r.deliveryDate)}</td>
                      <td className="py-2 pr-3">
                        {r.missesNeedBy ? (
                          <span className="text-[var(--color-error)]">Misses</span>
                        ) : (
                          <span className="text-[var(--color-success)]">OK</span>
                        )}
                      </td>
                      <td className="py-2">
                        <button
                          type="button"
                          className="demo-cta-secondary rounded px-2 py-1 text-xs"
                          data-testid={`shipping-pick-${r.carrierId}`}
                          onClick={() =>
                            setState((st) => selectBookingCarrier(st, selected.id, r.carrierId))
                          }
                        >
                          Select
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {selected.phase === "quote_drafts" && (
            <div
              className="mb-8 grid gap-4 lg:grid-cols-2 xl:grid-cols-4"
              data-testid="shipping-draft-grid"
            >
              {selected.carrierDrafts.map((d) => (
                <CarrierCard
                  key={d.carrierId}
                  draft={d}
                  onClarifyTransit={() =>
                    setState((st) => approveClarifyingReply(st, selected.id, d.carrierId))
                  }
                />
              ))}
            </div>
          )}

          {showReplyCards && (
            <div className="mb-8 grid gap-4 lg:grid-cols-2 xl:grid-cols-4" data-testid="shipping-reply-grid">
              {selected.carrierDrafts.map((d) => (
                <CarrierCard
                  key={d.carrierId}
                  draft={d}
                  onClarifyTransit={() =>
                    setState((st) => approveClarifyingReply(st, selected.id, d.carrierId))
                  }
                />
              ))}
            </div>
          )}

          {(selected.phase === "booking_pending" || selected.phase === "booked") &&
            bookingMail &&
            customerMail && (
              <section className="mb-6 grid gap-4 lg:grid-cols-2" data-testid="shipping-booking">
                <BookingDraftPanel
                  title="Booking confirmation"
                  to={bookingMail.to}
                  subject={bookingMail.subject}
                  bodyHtml={bookingMail.bodyHtml}
                  approved={selected.bookingConfirmationApproved}
                  approvedLabel={`Approved by ${OAKMERE_OPERATOR.name} · ${formatDemoDateTime(
                    SHIPPING_DEMO_ERP_WRITE_AT,
                  )}`}
                  approveTestId="shipping-approve-booking"
                  onApprove={() =>
                    setState((st) => approveBookingConfirmation(st, selected.id))
                  }
                />
                <BookingDraftPanel
                  title="Customer ship notice"
                  to={customerMail.to}
                  subject={customerMail.subject}
                  bodyHtml={customerMail.bodyHtml}
                  approved={selected.customerNoticeApproved}
                  approvedLabel={`Approved by ${OAKMERE_OPERATOR.name} · ${formatDemoDateTime(
                    SHIPPING_DEMO_ERP_WRITE_AT,
                  )}`}
                  approveTestId="shipping-approve-notice"
                  approveDisabled={!selected.bookingConfirmationApproved}
                  onApprove={() =>
                    setState((st) => approveCustomerShipNotice(st, selected.id))
                  }
                />
                {selected.customerNoticeApproved && selected.erpWriteStatus !== "success" && (
                  <div className="lg:col-span-2">
                    <button
                      type="button"
                      className="demo-cta rounded-lg px-4 py-2 text-sm"
                      onClick={() => setState((st) => commitErpBooking(st, selected.id))}
                      data-testid="shipping-erp-commit"
                    >
                      Write booking to ERP
                    </button>
                  </div>
                )}
              </section>
            )}

          {(selected.erpWriteStatus === "success" || selected.erpWriteStatus === "timeout") && (
            <ErpResultCard
              shipment={selected}
              onRetry={() => setState((st) => retryErpBooking(st, selected.id))}
            />
          )}
        </>
      )}

      {toneOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[80vh] w-full max-w-lg overflow-auto rounded-xl bg-white p-6">
            <h2 className="font-display text-xl">Dana&apos;s email tone</h2>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Past emails the drafts learned phrasing from (fictional).
            </p>
            <ul className="mt-4 space-y-3">
              {state.toneSamples.map((t) => (
                <li key={t.id} className="rounded-lg border border-[var(--color-border)] p-3 text-sm">
                  <div className="font-mono-ui text-xs text-[var(--color-muted)]">{t.from}</div>
                  <div className="font-medium">{t.subject}</div>
                  <p className="mt-1 text-[var(--color-muted)]">{t.excerpt}</p>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="demo-cta mt-4 rounded-lg px-4 py-2 text-sm"
              onClick={() => setToneOpen(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function openPacking(st: ShippingDemoState, id: string) {
  return { ...st, showPackingListForShipmentId: id };
}

function BookingDraftPanel({
  title,
  to,
  subject,
  bodyHtml,
  approved,
  approvedLabel,
  approveTestId,
  approveDisabled,
  onApprove,
}: {
  title: string;
  to: string;
  subject: string;
  bodyHtml: string;
  approved: boolean;
  approvedLabel: string;
  approveTestId: string;
  approveDisabled?: boolean;
  onApprove: () => void;
}) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-white p-4">
      <h3 className="font-display text-lg">{title}</h3>
      <dl className="mt-2 space-y-1 text-xs text-[var(--color-muted)]">
        <div>
          <dt className="inline">To </dt>
          <dd className="inline text-[var(--color-ink)]">{to}</dd>
        </div>
        <div>
          <dt className="inline">Subject </dt>
          <dd className="inline text-[var(--color-ink)]">{subject}</dd>
        </div>
      </dl>
      <div className="mt-3 rounded-lg bg-[var(--color-surface-soft)] p-3" dangerouslySetInnerHTML={{ __html: bodyHtml }} />
      {approved ? (
        <p className="mt-3 text-sm text-[var(--color-success)]">{approvedLabel}</p>
      ) : (
        <button
          type="button"
          disabled={approveDisabled}
          className="demo-cta mt-3 rounded-lg px-4 py-2 text-sm disabled:opacity-40"
          data-testid={approveTestId}
          onClick={onApprove}
        >
          Approve and send
        </button>
      )}
    </div>
  );
}

function DocChip({
  label,
  doc,
}: {
  label: string;
  doc: { title: string; body: string };
}) {
  return (
    <span title={doc.body} className="cursor-help rounded-full border border-[var(--color-border)] bg-white px-2 py-1">
      {label}
    </span>
  );
}

function ErpResultCard({
  shipment,
  onRetry,
}: {
  shipment: Shipment;
  onRetry: () => void;
}) {
  const failed = shipment.erpWriteStatus === "timeout";
  return (
    <div
      className={`mb-8 rounded-xl border p-4 text-sm ${
        failed
          ? "border-[var(--color-error)] bg-[var(--color-error-soft)]/40"
          : "border-[var(--color-line)] bg-[var(--color-surface)]"
      }`}
      data-testid="shipping-erp-result"
    >
      <p className="font-mono-ui text-xs uppercase text-[var(--color-muted)]">
        ERP sales order update
      </p>
      <p className="mt-2 font-medium">Global Shop Solutions (simulated)</p>
      <p className="mt-1 font-mono-ui text-xs">{shipment.soNumber} · SO_FREIGHT fields</p>
      {shipment.erpWriteStatus === "success" && shipment.erpWriteDetail && (
        <p className="mt-2 text-[var(--color-success)]">
          Written — {shipment.erpWriteDetail}
          {shipment.erpLastWriteAt
            ? ` · ${formatDemoDateTime(shipment.erpLastWriteAt)}`
            : ""}
        </p>
      )}
      {failed && (
        <>
          <p className="mt-2 text-[var(--color-error)]">
            Not saved — connection timed out (retry available)
          </p>
          <button
            type="button"
            className="demo-cta-secondary mt-3 rounded-lg px-4 py-2 text-sm"
            data-testid="shipping-erp-retry"
            onClick={onRetry}
          >
            Retry ERP write
          </button>
        </>
      )}
    </div>
  );
}