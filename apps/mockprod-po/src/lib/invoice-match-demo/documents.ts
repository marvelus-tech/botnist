import type { DocFormat, SourceDocument } from "./types";

export function documentPreviewHtml(doc: SourceDocument): string {
  const { format, kind, supplierName, reference, dateLabel, lines } = doc;
  const title =
    kind === "quote"
      ? "Oakmere Industrial · Request for quote / PO"
      : `${supplierName} · Invoice`;

  const header =
    format === "oakmere_quote"
      ? `<div class="oakmere-band">OAKMERE INDUSTRIAL · Fort Wayne, IN</div>
         <p class="meta">Buyer: Dana Reeves · Purchasing</p>
         <p class="meta">Supplier: ${supplierName}</p>`
      : format === "midland_invoice"
        ? `<div class="supplier-head midland">
             <strong>MIDLAND STEEL SUPPLY</strong><br/>
             PO Box 884 · Fort Wayne IN 46802
           </div>`
        : format === "greer_invoice"
          ? `<div class="supplier-head greer">
               <strong>GREER &amp; LOWE FULFILLMENT LLC</strong><br/>
               1200 Dock Rd · Fort Wayne IN
             </div>`
          : `<div class="supplier-head tessaro">
               <strong>TESSARO PRECISION MACHINING</strong><br/>
               Invoice remit: AP@tessaro-precision.example
             </div>`;

  const rows = lines
    .map(
      (l) => `<tr>
        <td class="num">${l.lineNo}</td>
        <td class="sku">${l.sku}</td>
        <td>${l.description}</td>
        <td class="num">${l.qty} ${l.unit}</td>
        <td class="num">$${l.unitPriceUsd.toFixed(2)}</td>
        <td class="num">$${(l.qty * l.unitPriceUsd).toFixed(2)}</td>
      </tr>`,
    )
    .join("");

  const total = lines.reduce((s, l) => s + l.qty * l.unitPriceUsd, 0);

  return `<article class="doc-preview doc-${format}" data-doc-format="${format}">
    <header><h2>${title}</h2>
    <p class="ref">Ref ${reference} · ${dateLabel}</p></header>
    ${header}
    <table><thead><tr><th>#</th><th>Item</th><th>Description</th><th>Qty</th><th>Unit</th><th>Ext</th></tr></thead>
    <tbody>${rows}</tbody>
    <tfoot><tr><td colspan="5">Total</td><td class="num">$${total.toFixed(2)}</td></tr></tfoot>
    </table>
  </article>`;
}