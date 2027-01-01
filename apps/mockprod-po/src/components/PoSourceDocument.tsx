"use client";

import type { ExtractedPo } from "@/lib/types";
import { money } from "@/lib/po-totals";
import { getSampleById } from "@/lib/demo-samples";
import { customerLetterheadTagline } from "@/lib/po-letterhead";

export type SourceFieldKey =
  | "po_number"
  | "po_date"
  | "customer_name"
  | "bill_to"
  | "ship_to"
  | "buyer_name"
  | "buyer_email"
  | "requested_ship_date"
  | `line-${number}-part`
  | `line-${number}-qty`
  | `line-${number}-total`
  | "subtotal"
  | "tax"
  | "freight"
  | "total";

function letterheadFromBillTo(billTo: string): string {
  const t = billTo.trim();
  if (!t) return "";
  return t.replace(/,\s*/g, " · ");
}

export function chipToSourceFields(chip: string): SourceFieldKey[] {
  const m: Record<string, SourceFieldKey[]> = {
    PO_NUMBER: ["po_number"],
    CUSTOMER: ["customer_name"],
    SHIP_TO: ["ship_to"],
    PRICE: ["line-0-total", "line-1-total", "total"],
    MATH: ["total", "subtotal"],
    PART: ["line-0-part", "line-1-part"],
    DUPLICATE: ["po_number"],
    CONFIDENCE: ["line-0-part", "line-1-part"],
  };
  return m[chip] ?? [];
}

function Src({
  fieldId,
  highlight,
  error,
  children,
  className = "",
}: {
  fieldId: SourceFieldKey;
  highlight: boolean;
  error: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      data-field-id={fieldId}
      className={`rounded-sm px-0.5 transition-colors duration-150 ${
        error
          ? "bg-[var(--color-error-soft)] ring-2 ring-[var(--color-error)]"
          : highlight
            ? "bg-[var(--color-gold-soft)] ring-2 ring-[var(--color-gold)]"
            : ""
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function PoSourceDocument({
  po,
  highlightField,
  errorFields,
}: {
  po: ExtractedPo;
  highlightField: SourceFieldKey | null;
  errorFields: Set<SourceFieldKey>;
}) {
  const sample = po._demo?.sampleId
    ? getSampleById(po._demo.sampleId)
    : null;
  const format =
    po._demo?.sourceFormat ??
    sample?.format ??
    (po.buyer_email?.includes("testcompanyb") ? "email-body" : "clean-pdf");

  const h = (id: SourceFieldKey) => highlightField === id;
  const err = (id: SourceFieldKey) => errorFields.has(id);

  if (format === "legacy-text") {
    return (
      <LegacyTextSource
        po={po}
        h={h}
        err={err}
        paymentTerms={sample?.paymentTerms ?? po.payment_terms ?? "Net 30"}
      />
    );
  }
  if (format === "email-body") {
    return (
      <EmailSource
        po={po}
        h={h}
        err={err}
        paymentTerms={sample?.paymentTerms ?? po.payment_terms ?? "Net 30"}
      />
    );
  }
  if (format === "serif-pdf" || format === "scan-pdf") {
    return (
      <SerifBwSource
        po={po}
        h={h}
        err={err}
        paymentTerms={sample?.paymentTerms ?? po.payment_terms ?? "Net 45"}
        scanned={format === "scan-pdf"}
      />
    );
  }
  return (
    <CleanPdfSource
      po={po}
      h={h}
      err={err}
      paymentTerms={sample?.paymentTerms ?? po.payment_terms ?? "Net 30"}
    />
  );
}

function TotalsBlock({
  po,
  h,
  err,
  compact,
}: {
  po: ExtractedPo;
  h: (id: SourceFieldKey) => boolean;
  err: (id: SourceFieldKey) => boolean;
  compact?: boolean;
}) {
  const label = po.tax_label ?? "Sales tax";
  const cls = compact ? "text-[11px]" : "text-xs";
  return (
    <div className={`ml-auto mt-3 w-[min(240px,55%)] space-y-1 ${cls}`}>
      <TotalsRow
        label="Subtotal"
        value={money(po.subtotal)}
        fieldId="subtotal"
        h={h}
        err={err}
      />
      <TotalsRow label={label} value={money(po.tax)} fieldId="tax" h={h} err={err} />
      <TotalsRow
        label="Freight"
        value={money(po.freight)}
        fieldId="freight"
        h={h}
        err={err}
      />
      <TotalsRow
        label="Total"
        value={money(po.total)}
        fieldId="total"
        h={h}
        err={err}
        strong
      />
    </div>
  );
}

function TotalsRow({
  label,
  value,
  fieldId,
  h,
  err,
  strong,
}: {
  label: string;
  value: string;
  fieldId: SourceFieldKey;
  h: (id: SourceFieldKey) => boolean;
  err: (id: SourceFieldKey) => boolean;
  strong?: boolean;
}) {
  return (
    <div
      className={`flex justify-between gap-4 ${strong ? "border-t border-[#1a2a1a]/20 pt-1 font-semibold" : ""}`}
    >
      <span>{label}</span>
      <Src fieldId={fieldId} highlight={h(fieldId)} error={err(fieldId)}>
        {value}
      </Src>
    </div>
  );
}

function LineTable({
  po,
  h,
  err,
  compact,
}: {
  po: ExtractedPo;
  h: (id: SourceFieldKey) => boolean;
  err: (id: SourceFieldKey) => boolean;
  compact?: boolean;
}) {
  return (
    <>
      <table
        className={`w-full border-collapse text-left ${compact ? "text-[11px]" : "text-xs"}`}
      >
        <thead>
          <tr className="border-b border-[#1a2a1a]/20">
            <th className="py-1.5 pr-2 font-semibold">Part #</th>
            <th className="py-1.5 pr-2 font-semibold">Description</th>
            <th className="py-1.5 pr-2 text-right font-semibold">Qty</th>
            <th className="py-1.5 pr-2 text-right font-semibold">Unit</th>
            <th className="py-1.5 text-right font-semibold">Ext.</th>
          </tr>
        </thead>
        <tbody>
          {po.lines.map((line, idx) => (
            <tr key={idx} className="border-b border-[#1a2a1a]/10">
              <td className="py-1.5 pr-2 font-mono-ui">
                <Src
                  fieldId={`line-${idx}-part`}
                  highlight={h(`line-${idx}-part`)}
                  error={err(`line-${idx}-part`)}
                >
                  {line.part_number}
                </Src>
              </td>
              <td className="py-1.5 pr-2">{line.description}</td>
              <td className="py-1.5 pr-2 text-right">
                <Src
                  fieldId={`line-${idx}-qty`}
                  highlight={h(`line-${idx}-qty`)}
                  error={err(`line-${idx}-qty`)}
                >
                  {line.quantity}
                </Src>
              </td>
              <td className="py-1.5 pr-2 text-right">{money(line.unit_price)}</td>
              <td className="py-1.5 text-right">
                <Src
                  fieldId={`line-${idx}-total`}
                  highlight={h(`line-${idx}-total`)}
                  error={err(`line-${idx}-total`)}
                >
                  {money(line.line_total)}
                </Src>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <TotalsBlock po={po} h={h} err={err} compact={compact} />
    </>
  );
}

function CleanPdfSource({
  po,
  h,
  err,
  paymentTerms,
}: {
  po: ExtractedPo;
  h: (id: SourceFieldKey) => boolean;
  err: (id: SourceFieldKey) => boolean;
  paymentTerms: string;
}) {
  return (
    <div className="po-source-paper mx-auto w-full max-w-none bg-white p-8 shadow-lg">
      <header className="flex items-start justify-between border-b-2 border-[#1e3a2f] pb-4">
        <div>
          <p className="font-display text-xl font-semibold text-[#1e3a2f]">
            {po.customer_name}
          </p>
          <p className="text-[10px] uppercase tracking-widest text-[#5a6b5a]">
            {customerLetterheadTagline(po.customer_name)}
          </p>
        </div>
        <div className="text-right">
          <p className="font-display text-2xl font-bold text-[#c45c26]">
            PURCHASE ORDER
          </p>
          <p className="mt-1 font-mono-ui text-sm">
            #{" "}
            <Src fieldId="po_number" highlight={h("po_number")} error={err("po_number")}>
              {po.po_number}
            </Src>
          </p>
          <p className="text-xs text-[#5a6b5a]">
            Date{" "}
            <Src fieldId="po_date" highlight={h("po_date")} error={err("po_date")}>
              {po.po_date}
            </Src>
          </p>
        </div>
      </header>

      <div className="mt-5 grid grid-cols-2 gap-4 text-xs">
        <div>
          <p className="mb-1 font-semibold uppercase text-[#5a6b5a]">Bill to</p>
          <p>
            <Src
              fieldId="customer_name"
              highlight={h("customer_name")}
              error={err("customer_name")}
            >
              {po.customer_name}
            </Src>
          </p>
          <p>{po.bill_to}</p>
        </div>
        <div>
          <p className="mb-1 font-semibold uppercase text-[#5a6b5a]">Ship to</p>
          <p>
            <Src fieldId="ship_to" highlight={h("ship_to")} error={err("ship_to")}>
              {po.ship_to || "—"}
            </Src>
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
        <p>
          Buyer:{" "}
          <Src fieldId="buyer_name" highlight={h("buyer_name")} error={err("buyer_name")}>
            {po.buyer_name}
          </Src>
        </p>
        <p>
          Email:{" "}
          <Src fieldId="buyer_email" highlight={h("buyer_email")} error={err("buyer_email")}>
            {po.buyer_email}
          </Src>
        </p>
        <p>
          Requested ship:{" "}
          <Src
            fieldId="requested_ship_date"
            highlight={h("requested_ship_date")}
            error={err("requested_ship_date")}
          >
            {po.requested_ship_date}
          </Src>
        </p>
        <p>Terms: {paymentTerms}</p>
      </div>

      <div className="mt-6">
        <LineTable po={po} h={h} err={err} />
      </div>

      <div className="mt-10 border-t border-[#1a2a1a]/15 pt-6 text-xs">
        <p className="text-[#5a6b5a]">
          Please acknowledge receipt. Send invoices to{" "}
          {po.buyer_email?.replace(/^[^@]+@/, "AP@") ?? "accounts payable"}. FOB
          destination.
        </p>
        <div className="mt-8 flex justify-between">
          <div className="w-48 border-b border-[#1a2a1a] pb-1">
            Authorized signature
          </div>
          <p className="text-[#5a6b5a]">Page 1 of 1</p>
        </div>
      </div>
    </div>
  );
}

function SerifBwSource({
  po,
  h,
  err,
  paymentTerms,
  scanned,
}: {
  po: ExtractedPo;
  h: (id: SourceFieldKey) => boolean;
  err: (id: SourceFieldKey) => boolean;
  paymentTerms: string;
  scanned?: boolean;
}) {
  return (
    <div className="po-source-scan-wrap flex justify-center p-4">
      <div
        className={`relative max-w-[480px] bg-white p-6 font-serif text-[#111] shadow-xl ${
          scanned ? "po-source-scan -rotate-[1.2deg] bg-[#f4f1e8]" : ""
        }`}
      >
        {scanned ? (
          <div className="pointer-events-none absolute right-6 top-10 z-10 rotate-12 rounded border-4 border-[#8b2e2e]/70 px-3 py-1 font-mono-ui text-sm font-bold uppercase text-[#8b2e2e]/80">
            Received
            <br />
            WH-3
          </div>
        ) : null}
        <header className="border-b border-[#111] pb-3">
          <p className="text-lg font-bold">{po.customer_name}</p>
          <p className="font-mono-ui text-xs">
            {letterheadFromBillTo(po.bill_to)}
          </p>
          <p className="mt-2 font-mono-ui text-sm font-bold">
            PO{" "}
            <Src fieldId="po_number" highlight={h("po_number")} error={err("po_number")}>
              {po.po_number}
            </Src>{" "}
            ·{" "}
            <Src fieldId="po_date" highlight={h("po_date")} error={err("po_date")}>
              {po.po_date}
            </Src>
          </p>
        </header>
        <div className="mt-3 space-y-1 text-[11px]">
          <p>Vendor: MockProd / Oakmere Components</p>
          <p>
            Ship:{" "}
            <Src fieldId="ship_to" highlight={h("ship_to")} error={err("ship_to")}>
              {po.ship_to}
            </Src>
          </p>
          <p>
            Contact:{" "}
            <Src fieldId="buyer_name" highlight={h("buyer_name")} error={err("buyer_name")}>
              {po.buyer_name}
            </Src>{" "}
            (
            <Src fieldId="buyer_email" highlight={h("buyer_email")} error={err("buyer_email")}>
              {po.buyer_email}
            </Src>
            )
          </p>
          <p>Terms: {paymentTerms}</p>
        </div>
        <div className="mt-4 text-[#111]">
          <LineTable po={po} h={h} err={err} compact />
        </div>
      </div>
    </div>
  );
}

function EmailSource({
  po,
  h,
  err,
  paymentTerms,
}: {
  po: ExtractedPo;
  h: (id: SourceFieldKey) => boolean;
  err: (id: SourceFieldKey) => boolean;
  paymentTerms: string;
}) {
  return (
    <div className="po-source-email mx-auto w-full max-w-none overflow-hidden rounded-xl border border-[var(--color-line)] bg-white shadow-lg">
      <div className="flex items-center gap-2 border-b border-[var(--color-line)] bg-[#f0f2f5] px-4 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-[#e0443e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#ffc107]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#4caf50]" />
        <span className="ml-2 text-xs text-[var(--color-muted)]">Mail — Test Company B</span>
      </div>
      <div className="space-y-3 p-4 text-sm">
        <p>
          <span className="inline-block w-14 text-[var(--color-muted)]">From</span>
          <Src fieldId="buyer_email" highlight={h("buyer_email")} error={err("buyer_email")}>
            {po.buyer_name} &lt;{po.buyer_email}&gt;
          </Src>
        </p>
        <p>
          <span className="inline-block w-14 text-[var(--color-muted)]">To</span>
          orders@mockprod.example
        </p>
        <p>
          <span className="inline-block w-14 text-[var(--color-muted)]">Subject</span>
          <Src fieldId="po_number" highlight={h("po_number")} error={err("po_number")}>
            PO {po.po_number} — line items below
          </Src>
        </p>
        <hr className="border-[var(--color-line)]" />
        <div className="whitespace-pre-wrap font-mono-ui text-xs leading-relaxed text-[var(--color-ink)]">
          {`Hi team,

Please process this PO ${po.po_number} (${po.po_date}) for `}
          <Src
            fieldId="customer_name"
            highlight={h("customer_name")}
            error={err("customer_name")}
          >
            {po.customer_name}
          </Src>
          {`.

Ship to:
`}
          <Src fieldId="ship_to" highlight={h("ship_to")} error={err("ship_to")}>
            {po.ship_to}
          </Src>
          {`

Request ship by `}
          <Src
            fieldId="requested_ship_date"
            highlight={h("requested_ship_date")}
            error={err("requested_ship_date")}
          >
            {po.requested_ship_date}
          </Src>
          {`. Terms: ${paymentTerms}

Lines:`}
          {po.lines.map((l, i) => (
            <span key={i}>
              {"\n"}
              <Src
                fieldId={`line-${i}-part`}
                highlight={h(`line-${i}-part`)}
                error={err(`line-${i}-part`)}
              >
                {l.quantity} x {l.part_number}
              </Src>
              {` — ${l.description} @ ${money(l.unit_price)} = ${money(l.line_total)}`}
            </span>
          ))}
          {`

Subtotal ${money(po.subtotal)}
${po.tax_label ?? "Tax"} ${money(po.tax)}
Freight ${money(po.freight)}
TOTAL ${money(po.total)}

Thanks,
`}
          <Src fieldId="buyer_name" highlight={h("buyer_name")} error={err("buyer_name")}>
            {po.buyer_name}
          </Src>
        </div>
      </div>
    </div>
  );
}

function LegacyTextSource({
  po,
  h,
  err,
  paymentTerms,
}: {
  po: ExtractedPo;
  h: (id: SourceFieldKey) => boolean;
  err: (id: SourceFieldKey) => boolean;
  paymentTerms: string;
}) {
  return (
    <div className="po-source-legacy mx-auto w-full max-w-none bg-[#f5f5f0] p-6 font-mono-ui text-[11px] leading-snug text-[#111] shadow-lg">
      <pre className="whitespace-pre-wrap">
        {`===============================================================================
                        RIDGE CAST INDUSTRIES
                     PURCHASE ORDER (PLAIN TEXT)
===============================================================================
PO NUMBER: `}
        <Src fieldId="po_number" highlight={h("po_number")} error={err("po_number")}>
          {po.po_number}
        </Src>
        {`          DATE: `}
        <Src fieldId="po_date" highlight={h("po_date")} error={err("po_date")}>
          {po.po_date}
        </Src>
        {`
VENDOR: Oakmere Components / MockProd
SHIP VIA: ${po.ship_via ?? "Ground"}
TERMS: ${paymentTerms}
-------------------------------------------------------------------------------
SHIP TO:
`}
        <Src fieldId="ship_to" highlight={h("ship_to")} error={err("ship_to")}>
          {po.ship_to}
        </Src>
        {`
-------------------------------------------------------------------------------
LN  BUYER#     OUR PART#    QTY  UOM  UNIT PRICE    EXTENSION
--  --------   ----------   ---  ---  ----------    ----------`}
        {po.lines.map((l, i) => (
          <span key={i}>
            {"\n"}
            {String(i + 1).padStart(2, " ")}{" "}
            {(l.buyer_item_number ?? "—").padEnd(10)}{" "}
            <Src
              fieldId={`line-${i}-part`}
              highlight={h(`line-${i}-part`)}
              error={err(`line-${i}-part`)}
            >
              {l.part_number.padEnd(10)}
            </Src>{" "}
            <Src
              fieldId={`line-${i}-qty`}
              highlight={h(`line-${i}-qty`)}
              error={err(`line-${i}-qty`)}
            >
              {String(l.quantity).padStart(3, " ")}
            </Src>{" "}
            EA {money(l.unit_price).padStart(10)}{" "}
            {money(l.line_total).padStart(10)}
          </span>
        ))}
        {`
-------------------------------------------------------------------------------
SUBTOTAL: ${money(po.subtotal).padStart(12)}
FREIGHT:  ${money(po.freight).padStart(12)}
${(po.tax_label ?? "TAX").toUpperCase()}: ${money(po.tax).padStart(12)}
TOTAL:    `}
        <Src fieldId="total" highlight={h("total")} error={err("total")}>
          {money(po.total)}
        </Src>
        {`
NOTE: ${po.po_note ?? ""}
===============================================================================`}
      </pre>
    </div>
  );
}