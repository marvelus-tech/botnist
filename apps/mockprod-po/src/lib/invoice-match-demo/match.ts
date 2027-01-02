import type { DocLine, LineComparisonRow, LineMatchStatus, MatchSummary, SourceDocument } from "./types";

function skuKey(line: DocLine): string {
  return line.sku.trim().toUpperCase();
}

function roundUsd(n: number): number {
  return Math.round(n * 100) / 100;
}

function comparePair(quote: DocLine, invoice: DocLine): { status: LineMatchStatus; deltaUsd: number; detail: string } {
  const qExt = roundUsd(quote.qty * quote.unitPriceUsd);
  const iExt = roundUsd(invoice.qty * invoice.unitPriceUsd);
  const extDelta = roundUsd(iExt - qExt);

  if (invoice.qty < quote.qty && invoice.unitPriceUsd === quote.unitPriceUsd) {
    const missing = quote.qty - invoice.qty;
    const deltaUsd = roundUsd(-missing * quote.unitPriceUsd);
    return {
      status: "short_ship",
      deltaUsd,
      detail: `Invoice short ${missing} ${quote.unit} (${invoice.qty} of ${quote.qty} shipped).`,
    };
  }

  if (invoice.qty !== quote.qty) {
    return {
      status: "qty_mismatch",
      deltaUsd: extDelta,
      detail: `Quantity ${invoice.qty} invoiced vs ${quote.qty} quoted.`,
    };
  }

  if (invoice.unitPriceUsd > quote.unitPriceUsd) {
    const per = roundUsd(invoice.unitPriceUsd - quote.unitPriceUsd);
    return {
      status: "overcharge",
      deltaUsd: extDelta,
      detail: `Unit price $${invoice.unitPriceUsd.toFixed(2)} vs quoted $${quote.unitPriceUsd.toFixed(2)} (+$${per.toFixed(2)} each).`,
    };
  }

  if (invoice.unitPriceUsd < quote.unitPriceUsd) {
    return {
      status: "undercharge",
      deltaUsd: extDelta,
      detail: `Unit price $${invoice.unitPriceUsd.toFixed(2)} vs quoted $${quote.unitPriceUsd.toFixed(2)}.`,
    };
  }

  return { status: "matched", deltaUsd: 0, detail: "Line matches quote." };
}

export function compareQuoteToInvoice(quote: SourceDocument, invoice: SourceDocument): MatchSummary {
  const quoteBySku = new Map(quote.lines.map((l) => [skuKey(l), l]));
  const invoiceBySku = new Map(invoice.lines.map((l) => [skuKey(l), l]));
  const allSkus = new Set([...quoteBySku.keys(), ...invoiceBySku.keys()]);
  const rows: LineComparisonRow[] = [];
  let idx = 0;

  for (const key of [...allSkus].sort()) {
    const q = quoteBySku.get(key) ?? null;
    const inv = invoiceBySku.get(key) ?? null;
    idx += 1;
    if (q && inv) {
      const cmp = comparePair(q, inv);
      rows.push({
        id: `row-${idx}`,
        skuKey: key,
        quoteLine: q,
        invoiceLine: inv,
        status: cmp.status,
        deltaUsd: cmp.deltaUsd,
        detail: cmp.detail,
      });
    } else if (inv && !q) {
      const ext = roundUsd(inv.qty * inv.unitPriceUsd);
      rows.push({
        id: `row-${idx}`,
        skuKey: key,
        quoteLine: null,
        invoiceLine: inv,
        status: "not_on_quote",
        deltaUsd: ext,
        detail: "Billed on invoice but not on the approved quote.",
      });
    } else if (q && !inv) {
      rows.push({
        id: `row-${idx}`,
        skuKey: key,
        quoteLine: q,
        invoiceLine: null,
        status: "not_on_invoice",
        deltaUsd: roundUsd(-q.qty * q.unitPriceUsd),
        detail: "On quote but missing from invoice.",
      });
    }
  }

  const matchedCount = rows.filter((r) => r.status === "matched").length;
  const issueCount = rows.length - matchedCount;
  const totalDeltaUsd = roundUsd(rows.reduce((s, r) => s + r.deltaUsd, 0));
  const allMatched = issueCount === 0;

  return {
    rows,
    totalDeltaUsd,
    matchedCount,
    issueCount,
    allMatched,
    collapsedQuiet: allMatched,
    estimatedMinutesSaved: allMatched ? 12 : 0,
  };
}