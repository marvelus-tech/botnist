import type { InvoicePair } from "./types";

export type CorrectionEmailContent = {
  subject: string;
  bodyHtml: string;
  previewLine: string;
};

function signOff(): string {
  return `<p>Thanks,<br/>Dana Reeves<br/>Purchasing, Oakmere Industrial</p>`;
}

function tessaroCorrection(pair: InvoicePair): CorrectionEmailContent {
  const inv = pair.invoice.reference;
  const po = pair.poRef;
  return {
    subject: `Correction requested: ${inv} vs ${po}`,
    bodyHtml: `<p>Hello Tessaro accounts team,</p>
<p>We reviewed invoice <strong>${inv}</strong> against <strong>${po}</strong> (quote Rev 2, approved Jan 5, 2027) and need two corrections before we can release payment:</p>
<ol class="list-decimal space-y-2 pl-5">
<li><strong>TS-PUMP-1</strong> Coolant sump pump rebuild kit, 1 kit at $385.00, is not on the approved quote. Please remove it, or send a quote for approval if it was requested separately.</li>
<li><strong>TS-VISE-6</strong> Precision vice 6&quot;, invoiced 3 of 4 ordered. Please confirm the ship date for the remaining 1, and bill it when it ships.</li>
</ol>
<p>Please send a revised invoice or credit memo. Reply to this email if you need our signed Rev 2 quote.</p>
${signOff()}`,
    previewLine:
      "Two corrections: unquoted TS-PUMP-1 ($385.00) and TS-VISE-6 short ship (3 of 4).",
  };
}

function genericCorrection(pair: InvoicePair): CorrectionEmailContent {
  const inv = pair.invoice.reference;
  const po = pair.poRef;
  const issues = pair.summary.rows.filter((r) => r.status !== "matched");
  const listItems = issues
    .map((r, i) => {
      const sku = r.skuKey;
      return `<li><strong>${sku}</strong> ${r.detail}</li>`;
    })
    .join("");
  const rev =
    pair.quoteRevision != null
      ? ` (${pair.quoteRevision.version}, approved ${pair.quoteRevision.approvedAtLabel})`
      : "";
  const preview = issues.length
    ? issues.map((r) => `${r.skuKey}: ${r.detail}`).join(" ")
    : "Line totals do not match the approved quote.";
  const greeting = pair.supplierName.includes(" ")
    ? `Hello ${pair.supplierName.split(" ")[0]} accounts team,`
    : "Hello accounts team,";

  return {
    subject: `Correction requested: ${inv} vs ${po}`,
    bodyHtml: `<p>${greeting}</p>
<p>We reviewed invoice <strong>${inv}</strong> against <strong>${po}</strong>${rev} and need the following corrected before we can release payment:</p>
<ol class="list-decimal space-y-2 pl-5">${listItems}</ol>
<p>Please send a revised invoice or credit memo. Reply to this email if you need our signed quote PDF.</p>
${signOff()}`,
    previewLine: preview.length > 120 ? `${preview.slice(0, 117)}…` : preview,
  };
}

export function buildCorrectionEmail(pair: InvoicePair): CorrectionEmailContent {
  if (pair.id === "pair-c") return tessaroCorrection(pair);
  return genericCorrection(pair);
}