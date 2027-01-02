"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, useCallback } from "react";
import type { ExtractedPo, PoLine, PurchaseOrderRow, ValidationChip } from "@/lib/types";
import { ValidationChips } from "@/components/ValidationChips";
import type { DemoScenarioId } from "@/lib/demo-scenarios";
import {
  isolateDemoValidationChips,
  shouldRunDuplicateCheck,
} from "@/lib/demo-validation";
import {
  approvalBlocked,
  humanReviewRequired,
  validatePurchaseOrder,
} from "@/lib/validation";
import { DemoStage } from "@/components/DemoStage";
import { EmailDraftPreview } from "@/components/EmailDraftPreview";
import { IntegrationWritePreview } from "@/components/IntegrationWritePreview";
import {
  clarificationMissingShipDraft,
  confirmationEmailDraft,
} from "@/lib/email-drafts";
import {
  buildCrmPreview,
  buildErpPreview,
  type IntegrationWriteState,
} from "@/lib/integration-preview";
import { getSampleById } from "@/lib/demo-samples";
import {
  money,
  recalculatePoTotals,
  computedRollup,
  totalDiscrepancy,
  fixDeclaredTotal,
  erpOrderTotal,
} from "@/lib/po-totals";
import { parseShipTo, formatShipTo } from "@/lib/ship-to";
import { CheckPillsRow } from "@/components/review/CheckPillsRow";
import { GoesToChips, FieldDestTags } from "@/components/review/GoesToChips";
import { DiscrepancyBanner } from "@/components/review/DiscrepancyBanner";
import {
  ConfidenceBanner,
  findUncertainLineIndex,
} from "@/components/review/ConfidenceBanner";
import {
  DuplicateBanner,
  type DuplicateContext,
} from "@/components/review/DuplicateBanner";
import { ReviewQueueBanner } from "@/components/review/ReviewQueueBanner";
import {
  ReviewStickyFooter,
  footerTotalDisplay,
} from "@/components/review/ReviewStickyFooter";
import {
  PoSourceDocument,
  chipToSourceFields,
  type SourceFieldKey,
} from "@/components/PoSourceDocument";
import { WriteDestinationsPanel } from "@/components/WriteDestinationsPanel";
import { buildWriteDestinations } from "@/lib/write-destinations";
import { frozenSourcePo } from "@/lib/source-po-snapshot";

export function ReviewClient({
  order,
  parts,
  customers,
  demoMode = false,
  duplicateOfId,
  duplicateContext = null,
  pipelineHome = false,
  footerElevated = false,
  onApproved,
  onPipelineClose,
}: {
  order: PurchaseOrderRow;
  parts: { part_number: string; list_price: number }[];
  customers: { name: string }[];
  demoMode?: boolean;
  duplicateOfId?: string | null;
  duplicateContext?: DuplicateContext | null;
  pipelineHome?: boolean;
  footerElevated?: boolean;
  onApproved?: (orderId: string) => void;
  onPipelineClose?: () => void;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pipelineModal =
    pipelineHome || searchParams.get("embed") === "pipeline";
  const initial =
    order.approved_json ?? order.extracted_json ?? emptyPo();

  const [form, setForm] = useState<ExtractedPo>(() => recalculatePoTotals(initial));
  const [sourcePo] = useState(() => frozenSourcePo(initial));
  const [emailDraft, setEmailDraft] = useState(order.email_draft ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [erpHeld, setErpHeld] = useState(order.status === "failed");
  const [focusField, setFocusField] = useState<SourceFieldKey | null>(null);
  const [hoverField, setHoverField] = useState<SourceFieldKey | null>(null);
  const [erpDestinations, setErpDestinations] = useState<
    ReturnType<typeof buildWriteDestinations> | null
  >(null);

  const patchForm = useCallback((patch: Partial<ExtractedPo> | ((f: ExtractedPo) => ExtractedPo)) => {
    setForm((f) => {
      const next = typeof patch === "function" ? patch(f) : { ...f, ...patch };
      return recalculatePoTotals(next);
    });
  }, []);

  const pickConfidentPart = useCallback(
    (lineIndex: number, partNumber: string, unitPrice: number) => {
      patchForm((f) => {
        const lines = [...f.lines];
        const line = lines[lineIndex]!;
        const qty = line.quantity;
        const correction =
          line.source_correction_label ??
          sourcePo.lines[lineIndex]?.source_correction_label;
        lines[lineIndex] = {
          ...line,
          part_number: partNumber,
          unit_price: unitPrice,
          line_total: Math.round(unitPrice * qty * 100) / 100,
          read_confidence: 1,
          part_alternatives: undefined,
          corrected_from_source: correction,
        };
        return { ...f, lines };
      });
    },
    [patchForm, sourcePo.lines],
  );

  const scenario = (form._demo?.scenario ??
    (order.extracted_json as ExtractedPo | null)?._demo?.scenario) as
    | DemoScenarioId
    | undefined;

  const chips = useMemo(() => {
    const dupes =
      duplicateOfId && shouldRunDuplicateCheck(scenario)
        ? [{ id: duplicateOfId, status: "done" }]
        : [];
    return isolateDemoValidationChips(
      validatePurchaseOrder(form, parts, customers, {
        duplicateMatches: dupes,
      }) as ValidationChip[],
      scenario,
    );
  }, [form, parts, customers, duplicateOfId, scenario]);

  const duplicateOverrideReason = form._demo?.duplicateOverrideReason?.trim() ?? "";
  const chipsForApprove = useMemo(
    () =>
      duplicateOverrideReason
        ? chips.map((c) =>
            c.id === "DUPLICATE"
              ? { ...c, status: "pass" as const, detail: duplicateOverrideReason }
              : c,
          )
        : chips,
    [chips, duplicateOverrideReason],
  );

  const blocked = approvalBlocked(chipsForApprove);
  const duplicateChip = chips.find((c) => c.id === "DUPLICATE");
  const confidenceChip = chips.find((c) => c.id === "CONFIDENCE");
  const uncertainLineIdx = findUncertainLineIndex(form.lines);
  const heldForReview = humanReviewRequired(chips) || erpHeld;

  const highlightField = hoverField ?? focusField;
  const errorFields = useMemo(() => {
    const set = new Set<SourceFieldKey>();
    for (const c of chips) {
      if (c.status === "fail" || c.status === "warn") {
        for (const f of chipToSourceFields(c.id)) set.add(f);
      }
    }
    return set;
  }, [chips]);

  const useHtmlSource = demoMode || Boolean(form._demo);
  const link = (key: SourceFieldKey) => ({
    onFocus: () => setFocusField(key),
    onBlur: () => setFocusField(null),
    onMouseEnter: () => setHoverField(key),
    onMouseLeave: () => setHoverField(null),
  });

  const integrationState: IntegrationWriteState = erpHeld
    ? "erp-failed"
    : blocked
      ? "blocked"
      : "preview";

  const confirmation = confirmationEmailDraft(form);
  const clarification =
    scenario === "missing-ship-to" ? clarificationMissingShipDraft(form) : null;

  const sourceFormat =
    form._demo?.sourceFormat ??
    (form._demo?.sampleId
      ? getSampleById(form._demo.sampleId)?.formatLabel
      : null);

  async function approve(retryErp = false) {
    setBusy(true);
    setError(null);
    setErpHeld(false);
    try {
      const payload = {
        approved: form,
        emailDraft,
        retryErp,
      };
      const res = await fetch(`/api/orders/${order.id}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        error?: string;
        message?: string;
        held?: boolean;
      };
      if (res.status === 503 && json.error === "erp_timeout") {
        setErpHeld(true);
        setErpDestinations(
          buildWriteDestinations(
            [
              { step: "write_crm", status: "complete", message: "CRM updated" },
              {
                step: "write_erp",
                status: "failed",
                message: "ERP connection timed out (simulated)",
              },
              { step: "write_folder", status: "running", message: "Not started" },
              { step: "write_log", status: "running", message: "Not started" },
              { step: "write_email", status: "running", message: "Not started" },
            ],
            "failed",
          ),
        );
        setError(
          json.message ??
            "Not saved to the ERP. Your approved order is held here until you retry.",
        );
        return;
      }
      if (!res.ok) throw new Error(json.error ?? json.message ?? "Approve failed");
      if (pipelineModal) {
        if (onApproved) onApproved(order.id);
        else {
          router.push(`/?order=${order.id}`);
          router.refresh();
        }
        return;
      }
      router.push(`/orders/${order.id}${demoMode ? "?demo=1" : ""}`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Approve failed");
    } finally {
      setBusy(false);
    }
  }

  function applyCustomerShipTo(name: string) {
    const saved =
      name === "Midwest Fabrication LLC"
        ? "2200 Steel Rd, Receiving Dock B, Gary, IN 46402"
        : name === "Harbor Logistics Inc"
          ? "88 Dock St, Warehouse 3, Baltimore, MD 21202"
          : "";
    if (saved) patchForm({ ship_to: saved });
  }

  const knownCustomer =
    chips.find((c) => c.id === "CUSTOMER")?.status === "pass";
  const discrepancy = totalDiscrepancy(form);
  const rollup = computedRollup(form);
  const shipParts = parseShipTo(form.ship_to, {
    siteName: form.customer_name,
  });

  function updateShipPart(patch: Partial<typeof shipParts>) {
    patchForm({ ship_to: formatShipTo({ ...shipParts, ...patch }) });
  }

  const content = demoMode ? (
    <div
      className={`demo-review-shell flex flex-col gap-4 pb-20 ${
        pipelineHome ? "min-h-[min(80vh,720px)] p-2" : "min-h-[calc(100vh-7rem)]"
      }`}
    >
      <div>
        <h1 className="font-display text-3xl">
          Review PO {form.po_number || order.po_number || "—"}
        </h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          {form.customer_name} · read by AI. Check it, change anything, then
          approve. Nothing is written until you do.
        </p>
        <div className="mt-3">
          <CheckPillsRow chips={chipsForApprove} />
        </div>
      </div>
      {discrepancy != null ? (
        <DiscrepancyBanner
          delta={discrepancy}
          computedTotal={rollup.total}
          onFix={() => patchForm(fixDeclaredTotal(form))}
        />
      ) : null}
      {duplicateChip?.status === "fail" &&
      !duplicateOverrideReason &&
      (duplicateContext ??
        (duplicateOfId
          ? {
              existingOrderId: duplicateOfId,
              poNumber: form.po_number,
              customerName: form.customer_name,
              salesOrderNumber: `SO-${form.po_number}`,
              enteredAt: null,
            }
          : null)) ? (
        <DuplicateBanner
          context={
            duplicateContext ?? {
              existingOrderId: duplicateOfId!,
              poNumber: form.po_number,
              customerName: form.customer_name,
              salesOrderNumber: `SO-${form.po_number}`,
              enteredAt: null,
            }
          }
          overridden={Boolean(duplicateOverrideReason)}
          overrideReason={duplicateOverrideReason}
          onOverride={(reason) =>
            patchForm((f) => ({
              ...f,
              _demo: { ...f._demo, duplicateOverrideReason: reason },
            }))
          }
        />
      ) : null}
      {(scenario === "review-queue" || form.po_number === "7721-RQ") &&
      heldForReview ? (
        <ReviewQueueBanner
          chips={chips}
          customerName={form.customer_name}
          shipZip={shipParts.zip}
          requestedShipDate={form.requested_ship_date ?? ""}
          onShipDate={(iso) => patchForm({ requested_ship_date: iso })}
          onShipZip={(zip) => updateShipPart({ zip })}
        />
      ) : null}
      {confidenceChip?.status !== "pass" && uncertainLineIdx >= 0 ? (
        <ConfidenceBanner
          lineIndex={uncertainLineIdx}
          line={form.lines[uncertainLineIdx]!}
          parts={parts}
          onPick={(partNumber, unitPrice) =>
            pickConfidentPart(uncertainLineIdx, partNumber, unitPrice)
          }
        />
      ) : null}
      <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-2">
        <div className="demo-source-panel demo-source-panel-fill rounded-2xl border border-[var(--color-line)] p-3">
          {sourceFormat ? (
            <p className="mb-2 shrink-0 font-mono-ui text-[10px] uppercase tracking-wide text-[var(--color-muted)]">
              Source: {sourceFormat}
            </p>
          ) : null}
          <div
            className="demo-source-doc-root min-h-0 flex-1 overflow-y-auto rounded-xl bg-[#e8e6e0] p-4"
            data-testid="demo-source-document"
          >
            <PoSourceDocument
              po={sourcePo}
              highlightField={highlightField}
              errorFields={errorFields}
            />
          </div>
        </div>
        <div className="flex min-h-0 flex-col gap-4 overflow-y-auto pb-28">
          <GoesToChips form={form} knownCustomer={knownCustomer} />
          <h2 className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
            Sales order
          </h2>
          <IntegrationWritePreview
            erp={buildErpPreview(form, integrationState)}
            crm={buildCrmPreview(form, integrationState)}
            state={integrationState}
            layout="erp-only"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="PO number">
              <input
                className="field-input w-full"
                value={form.po_number}
                onChange={(e) => patchForm({ po_number: e.target.value })}
                {...link("po_number")}
              />
              <FieldDestTags targets={["SHEET", "ERP", "FOLDER"]} />
            </Field>
            <Field label="PO date">
              <input
                type="date"
                className="field-input w-full"
                value={form.po_date?.slice(0, 10) ?? ""}
                onChange={(e) => patchForm({ po_date: e.target.value })}
                {...link("po_date")}
              />
            </Field>
            <Field label="Requested ship date">
              <input
                type="date"
                className="field-input w-full"
                value={form.requested_ship_date?.slice(0, 10) ?? ""}
                onChange={(e) =>
                  patchForm({ requested_ship_date: e.target.value })
                }
                {...link("requested_ship_date")}
              />
              <FieldDestTags targets={["ERP"]} />
            </Field>
            <Field label="Payment terms">
              <input
                className="field-input w-full"
                value={form.payment_terms ?? ""}
                onChange={(e) => patchForm({ payment_terms: e.target.value })}
              />
            </Field>
          </div>
          <Field label="Ship-to name">
            <input
              className="field-input w-full"
              value={shipParts.name}
              onChange={(e) => updateShipPart({ name: e.target.value })}
              {...link("ship_to")}
            />
          </Field>
          <div className="grid gap-2 sm:grid-cols-2">
            <Field label="Street">
              <input
                className="field-input w-full"
                value={shipParts.street}
                onChange={(e) => updateShipPart({ street: e.target.value })}
                {...link("ship_to")}
              />
            </Field>
            <Field label="City">
              <input
                className="field-input w-full"
                value={shipParts.city}
                onChange={(e) => updateShipPart({ city: e.target.value })}
              />
            </Field>
            <Field label="State">
              <input
                className="field-input w-full"
                value={shipParts.state}
                onChange={(e) => updateShipPart({ state: e.target.value })}
              />
            </Field>
            <Field label="ZIP">
              <input
                className="field-input w-full"
                value={shipParts.zip}
                onChange={(e) => updateShipPart({ zip: e.target.value })}
              />
              <FieldDestTags targets={["CRM", "ERP", "FOLDER"]} />
            </Field>
          </div>
          {!form.ship_to?.trim() ? (
            <button
              type="button"
              className="text-sm underline"
              onClick={() => applyCustomerShipTo(form.customer_name)}
            >
              Use saved address for {form.customer_name || "customer"}
            </button>
          ) : null}
          <div className="overflow-x-auto rounded-xl border border-[var(--color-line)]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--color-surface)]">
                <tr>
                  <th className="p-2">#</th>
                  <th className="p-2">Part</th>
                  <th className="p-2">Description</th>
                  <th className="p-2 text-right">Qty</th>
                  <th className="p-2">Unit</th>
                  <th className="p-2 text-right">Unit $</th>
                  <th className="p-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {form.lines.map((line, idx) => {
                  const inCatalog = parts.some(
                    (p) =>
                      p.part_number.toUpperCase() ===
                      line.part_number.toUpperCase(),
                  );
                  return (
                    <tr key={idx} className="border-t border-[var(--color-line)]">
                      <td className="p-2">{idx + 1}</td>
                      <td className="p-2 font-mono-ui">
                        {inCatalog ? "✓ " : ""}
                        <input
                          className="w-24 bg-transparent"
                          value={line.part_number}
                          onChange={(e) =>
                            patchForm((f) => {
                              const lines = [...f.lines];
                              lines[idx] = {
                                ...line,
                                part_number: e.target.value,
                              };
                              return { ...f, lines };
                            })
                          }
                          {...link(`line-${idx}-part` as SourceFieldKey)}
                        />
                        {line.corrected_from_source ? (
                          <p
                            data-testid={`line-${idx}-corrected-note`}
                            className="mt-1 max-w-[9rem] text-[10px] leading-snug text-[var(--color-muted)]"
                          >
                            Corrected from source: {line.corrected_from_source}
                          </p>
                        ) : null}
                      </td>
                      <td className="p-2">
                        <input
                          className="min-w-[120px] bg-transparent"
                          value={line.description ?? ""}
                          onChange={(e) =>
                            patchForm((f) => {
                              const lines = [...f.lines];
                              lines[idx] = {
                                ...line,
                                description: e.target.value,
                              };
                              return { ...f, lines };
                            })
                          }
                        />
                      </td>
                      <td className="p-2 text-right">
                        <input
                          type="number"
                          className="w-14 bg-transparent text-right"
                          value={line.quantity}
                          onChange={(e) =>
                            patchForm((f) => {
                              const lines = [...f.lines];
                              lines[idx] = {
                                ...line,
                                quantity: Number(e.target.value),
                              };
                              return { ...f, lines };
                            })
                          }
                          {...link(`line-${idx}-qty` as SourceFieldKey)}
                        />
                      </td>
                      <td className="p-2">{line.unit ?? "EA"}</td>
                      <td className="p-2 text-right">
                        {demoMode ? (
                          <span className="font-mono-ui">
                            {money(line.unit_price)}
                          </span>
                        ) : (
                          <input
                            type="number"
                            step="0.01"
                            className="w-20 bg-transparent text-right"
                            value={line.unit_price}
                            onChange={(e) =>
                              patchForm((f) => {
                                const lines = [...f.lines];
                                lines[idx] = {
                                  ...line,
                                  unit_price: Number(e.target.value),
                                };
                                return { ...f, lines };
                              })
                            }
                          />
                        )}
                      </td>
                      <td className="p-2 text-right font-mono-ui">
                        {money(line.line_total)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="space-y-1 text-sm">
            <p className="flex justify-between">
              <span>Subtotal ({form.lines.length} lines)</span>
              <span className="font-mono-ui">{money(form.subtotal)}</span>
            </p>
            <p className="flex justify-between">
              <span>Freight</span>
              <span className="font-mono-ui">{money(form.freight)}</span>
            </p>
            <p className="flex justify-between">
              <span>{form.tax_label ?? "Tax"}</span>
              <span className="font-mono-ui">{money(form.tax)}</span>
            </p>
            <p className="flex justify-between border-t border-[var(--color-line)] pt-2 font-medium">
              <span>Total</span>
              <span className="font-mono-ui">{money(form.total)}</span>
            </p>
          </div>
          <Field label="Note on the PO">
            <textarea
              className="field-input min-h-[72px] w-full"
              value={form.po_note ?? ""}
              onChange={(e) => patchForm({ po_note: e.target.value })}
            />
            <FieldDestTags targets={["FOLDER"]} />
          </Field>
          <h2 className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
            Customer and buyer
          </h2>
          <IntegrationWritePreview
            erp={buildErpPreview(form, integrationState)}
            crm={buildCrmPreview(form, integrationState)}
            state={integrationState}
            layout="crm-only"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Buyer name">
              <input
                className="field-input w-full"
                value={form.buyer_name ?? ""}
                onChange={(e) => patchForm({ buyer_name: e.target.value })}
                {...link("buyer_name")}
              />
              <FieldDestTags targets={["CRM"]} />
            </Field>
            <Field label="Buyer email">
              <input
                className="field-input w-full"
                value={form.buyer_email ?? ""}
                onChange={(e) => patchForm({ buyer_email: e.target.value })}
                {...link("buyer_email")}
              />
              <FieldDestTags targets={["CRM"]} />
            </Field>
          </div>
          <h2 className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
            Confirmation email
          </h2>
          <EmailDraftPreview
            draft={confirmation}
            editableBody={emailDraft}
            onBodyChange={setEmailDraft}
          />
          {clarification ? (
            <div className="mt-4">
              <h2 className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
                Clarification request (ship-to missing)
              </h2>
              <EmailDraftPreview draft={clarification} sendsAfterApproval={false} />
            </div>
          ) : null}
          {erpHeld && erpDestinations ? (
            <WriteDestinationsPanel
              rows={erpDestinations}
              orderId={order.id}
              demoMode
            />
          ) : null}
          {error ? (
            <p className="text-sm text-[var(--color-error)]">{error}</p>
          ) : null}
        </div>
      </div>
      <ReviewStickyFooter
        lineCount={form.lines.length}
        totalLabel={footerTotalDisplay(
          form.total,
          erpOrderTotal(form),
          discrepancy != null,
        )}
        onCancel={() =>
          pipelineModal && onPipelineClose
            ? onPipelineClose()
            : router.push("/")
        }
        onApprove={() => void approve(erpHeld)}
        approveDisabled={
          blocked || (order.status !== "needs_review" && !erpHeld)
        }
        approveLabel={
          erpHeld
            ? "Retry ERP save"
            : blocked
              ? "Approve (fix checks first)"
              : "Approve"
        }
        busy={busy}
        elevated={footerElevated || pipelineModal}
      />
    </div>
  ) : (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,44%)_minmax(0,56%)]">
      <div
        className={`demo-source-panel min-h-[60vh] rounded-2xl border bg-[var(--color-surface)] p-2 border-[var(--color-line)]`}
      >
        {sourceFormat ? (
          <p className="mb-2 px-2 font-mono-ui text-[10px] uppercase tracking-wide text-[var(--color-muted)]">
            Source: {sourceFormat}
          </p>
        ) : null}
        {useHtmlSource ? (
          <div className="max-h-[78vh] overflow-y-auto rounded-xl bg-[#e8e6e0] p-3">
            <PoSourceDocument
              po={sourcePo}
              highlightField={highlightField}
              errorFields={errorFields}
            />
          </div>
        ) : (
          <iframe
            title="Purchase order PDF"
            src={`/api/orders/${order.id}/pdf`}
            className="h-[70vh] w-full rounded-xl bg-white"
          />
        )}
      </div>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl">Review purchase order</h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Nothing is written to ERP, CRM, folders, or email until you approve below.
          </p>
        </div>

        {heldForReview ? (
          <div className="demo-alert rounded-xl border px-4 py-3 text-sm">
            <p className="font-medium text-[var(--color-ink)]">Held for human review</p>
            <p className="mt-1 text-[var(--color-muted)]">
              {erpHeld
                ? "ERP save did not finish. Retry below. The system checks for an existing sales order so you do not create a duplicate."
                : "Fix highlighted fields or choose a catalog match. Approval stays off until checks pass."}
            </p>
          </div>
        ) : null}

        <section className={chips.some((c) => c.status !== "pass") ? "demo-focus-panel rounded-xl p-4" : ""}>
          <h2 className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
            Checks before you approve
          </h2>
          <div className="mt-2">
            <ValidationChips chips={chips} />
          </div>
          {duplicateOfId ? (
            <p className="mt-3 text-sm">
              Existing order:{" "}
              <Link
                href={`/orders/${duplicateOfId}`}
                className="font-mono-ui underline"
              >
                View sales order
              </Link>
              . Discard this copy or change the PO number to mark a revision.
            </p>
          ) : null}
        </section>

        <FieldGroup title="Where this goes — ERP / CRM">
          <Field label="PO number">
            <input
              className="field-input"
              value={form.po_number}
              onChange={(e) => patchForm({ po_number: e.target.value })}
              {...link("po_number")}
            />
          </Field>
          <Field label="Customer">
            <input
              className="field-input"
              value={form.customer_name}
              onChange={(e) => patchForm({ customer_name: e.target.value })}
              {...link("customer_name")}
            />
          </Field>
          <Field label="Ship-to address" highlight={!form.ship_to?.trim()}>
            <textarea
              className="field-input min-h-[72px]"
              value={form.ship_to}
              onChange={(e) => patchForm({ ship_to: e.target.value })}
              {...link("ship_to")}
            />
            {!form.ship_to?.trim() ? (
              <button
                type="button"
                className="mt-2 text-sm text-[var(--color-ink)] underline"
                onClick={() => applyCustomerShipTo(form.customer_name)}
              >
                Use saved address for {form.customer_name || "customer"}
              </button>
            ) : null}
          </Field>
          <Field label="Buyer name">
            <input
              className="field-input"
              value={form.buyer_name}
              onChange={(e) => patchForm({ buyer_name: e.target.value })}
              {...link("buyer_name")}
            />
          </Field>
          <Field label="Buyer email">
            <input
              className="field-input"
              value={form.buyer_email}
              onChange={(e) => patchForm({ buyer_email: e.target.value })}
              {...link("buyer_email")}
            />
          </Field>
          <Field label="Requested ship date">
            <input
              type="date"
              className="field-input"
              value={form.requested_ship_date?.slice(0, 10) ?? ""}
              onChange={(e) =>
                patchForm({ requested_ship_date: e.target.value })
              }
              {...link("requested_ship_date")}
            />
          </Field>
        </FieldGroup>

        <FieldGroup title="Line items">
          {form.lines.map((line, idx) => (
            <LineEditor
              key={idx}
              line={line}
              lineIndex={idx}
              parts={parts}
              link={link}
              onChange={(next) => {
                patchForm((f) => {
                  const lines = [...f.lines];
                  lines[idx] = next;
                  return { ...f, lines };
                });
              }}
            />
          ))}
        </FieldGroup>

        <section className="rounded-xl border border-[var(--color-line)] bg-white p-4">
          <h2 className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
            Order totals
          </h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--color-muted)]">Subtotal</dt>
              <dd className="font-mono-ui">{money(form.subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--color-muted)]">
                {form.tax_label ?? "Tax"}
              </dt>
              <dd className="font-mono-ui">{money(form.tax)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--color-muted)]">Freight</dt>
              <dd className="font-mono-ui">{money(form.freight)}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-[var(--color-line)] pt-2 font-medium">
              <dt>Total</dt>
              <dd className="font-mono-ui">{money(form.total)}</dd>
            </div>
          </dl>
        </section>

        <IntegrationWritePreview
          erp={buildErpPreview(form, integrationState)}
          crm={buildCrmPreview(form, integrationState)}
          state={integrationState}
        />

        <FieldGroup title="Customer confirmation email">
          <EmailDraftPreview
            draft={confirmation}
            editableBody={emailDraft}
            onBodyChange={setEmailDraft}
          />
        </FieldGroup>

        {clarification ? (
          <FieldGroup title="Clarification request (if ship-to stays missing)">
            <EmailDraftPreview draft={clarification} sendsAfterApproval={false} />
            <p className="text-xs text-[var(--color-muted)]">
              Shown for this error demo. Fix ship-to or use the saved address, then approve to send
              the confirmation email above.
            </p>
          </FieldGroup>
        ) : null}

        {erpDestinations ? (
          <WriteDestinationsPanel
            rows={erpDestinations}
            orderId={order.id}
            demoMode={demoMode}
          />
        ) : null}

        {erpHeld ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => void approve(true)}
            className="demo-cta w-full rounded-xl px-4 py-3 font-medium disabled:opacity-50"
          >
            {busy ? "Retrying ERP…" : "Retry ERP save (no duplicate order)"}
          </button>
        ) : (
          <button
            type="button"
            disabled={
              busy || (order.status !== "needs_review" && !erpHeld) || blocked
            }
            onClick={() => void approve(false)}
            className="demo-cta w-full rounded-xl px-4 py-3 font-medium disabled:opacity-50"
          >
            {busy
              ? "Filing…"
              : blocked
                ? "Approve (fix checks first)"
                : "Approve and file to five systems"}
          </button>
        )}
        {error ? (
          <p className="text-sm text-[var(--color-error)]">{error}</p>
        ) : null}
        {demoMode ? (
          <Link
            href="/sample-order-entry"
            className="inline-block text-sm text-[var(--color-muted)] underline"
          >
            Back to demo scenarios
          </Link>
        ) : null}
      </div>
    </div>
  );

  if (demoMode && pipelineModal) {
    return content;
  }
  if (demoMode) {
    return <DemoStage backdrop={false}>{content}</DemoStage>;
  }
  return content;
}

function LineEditor({
  line,
  lineIndex,
  parts,
  link,
  onChange,
}: {
  line: PoLine;
  lineIndex: number;
  parts: { part_number: string; list_price: number }[];
  link: (key: SourceFieldKey) => {
    onFocus: () => void;
    onBlur: () => void;
    onMouseEnter: () => void;
    onMouseLeave: () => void;
  };
  onChange: (line: PoLine) => void;
}) {
  const partKey = `line-${lineIndex}-part` as SourceFieldKey;
  const qtyKey = `line-${lineIndex}-qty` as SourceFieldKey;
  const totalKey = `line-${lineIndex}-total` as SourceFieldKey;
  const uncertain =
    line.read_confidence != null &&
    line.read_confidence < 0.75 &&
    (line.part_alternatives?.length ?? 0) > 1;

  return (
    <div
      className={`grid gap-2 rounded-lg border p-3 ${
        uncertain
          ? "demo-focus-panel border-[var(--color-gold)]"
          : "border-[var(--color-line)]"
      }`}
    >
      {uncertain ? (
        <p className="text-sm text-[var(--color-muted)]">
          Low confidence on part number
          {line.source_text ? (
            <>
              {" "}
              near:{" "}
              <span className="font-mono-ui text-xs text-[var(--color-ink)]">
                {line.source_text}
              </span>
            </>
          ) : null}
        </p>
      ) : null}
      {uncertain && line.part_alternatives ? (
        <div className="flex flex-wrap gap-2">
          {line.part_alternatives.map((alt) => {
            const catalog = parts.find(
              (p) =>
                p.part_number.toUpperCase() === alt.part_number.toUpperCase(),
            );
            return (
              <button
                key={alt.part_number}
                type="button"
                className="rounded-lg border border-[var(--color-gold)] bg-white px-3 py-1.5 text-sm hover:bg-[var(--color-gold-soft)]"
                onClick={() =>
                  onChange({
                    ...line,
                    part_number: alt.part_number,
                    unit_price: catalog?.list_price ?? line.unit_price,
                    read_confidence: 1,
                    part_alternatives: undefined,
                  })
                }
              >
                {alt.part_number}
                {alt.label ? ` (${alt.label})` : ""}
              </button>
            );
          })}
        </div>
      ) : null}
      <label className="block text-xs text-[var(--color-muted)]">
        Part number
        <input
          className="field-input mt-1 font-mono-ui text-sm"
          value={line.part_number}
          onChange={(e) => onChange({ ...line, part_number: e.target.value })}
          {...link(partKey)}
        />
      </label>
      <label className="block text-xs text-[var(--color-muted)]">
        Description
        <input
          className="field-input mt-1"
          value={line.description ?? ""}
          onChange={(e) => onChange({ ...line, description: e.target.value })}
        />
      </label>
      <div className="grid grid-cols-3 gap-2">
        <label className="text-xs text-[var(--color-muted)]">
          Qty
          <input
            type="number"
            className="field-input mt-1 w-full"
            value={line.quantity}
            onChange={(e) =>
              onChange({
                ...line,
                quantity: Number(e.target.value),
              })
            }
            {...link(qtyKey)}
          />
        </label>
        <label className="text-xs text-[var(--color-muted)]">
          Unit price ($)
          <input
            type="number"
            step="0.01"
            className="field-input mt-1 w-full"
            value={line.unit_price}
            onChange={(e) =>
              onChange({
                ...line,
                unit_price: Number(e.target.value),
              })
            }
          />
        </label>
        <label className="text-xs text-[var(--color-muted)]">
          Line total ($)
          <input
            type="number"
            step="0.01"
            className="field-input mt-1 w-full font-mono-ui"
            value={line.line_total}
            readOnly
            {...link(totalKey)}
          />
        </label>
      </div>
    </div>
  );
}

function FieldGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
        {title}
      </h2>
      <div className="mt-2 space-y-3">{children}</div>
    </section>
  );
}

function Field({
  label,
  children,
  highlight,
}: {
  label: string;
  children: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <label className="block text-sm">
      <span
        className={
          highlight ? "font-medium text-[var(--color-error)]" : "text-[var(--color-muted)]"
        }
      >
        {label}
      </span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

function emptyPo(): ExtractedPo {
  return {
    po_number: "",
    po_date: "",
    customer_name: "",
    buyer_name: "",
    buyer_email: "",
    bill_to: "",
    ship_to: "",
    lines: [],
    subtotal: 0,
    tax: 0,
    freight: 0,
    total: 0,
    requested_ship_date: "",
  };
}