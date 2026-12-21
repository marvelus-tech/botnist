import PDFDocument from "pdfkit";
import { createWriteStream } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, "../seed-assets/sample-pos");

const samples = [
  {
    file: "mockprod-test-company-b-po-10482.pdf",
    po_number: "TCB-10482",
    customer: "Test Company B",
    buyer: "Dana Reeves",
    email: "dana@testcompanyb.example",
    lines: [
      ["OC-CART-48", "Heavy-duty steel cart 48", 4, 1050.0],
      ["OC-SHELF-60", 'Boltless shelving 60"', 8, 760.0],
    ],
    ship: "2026-02-15",
  },
  {
    file: "mockprod-midwest-fabrication-po-7721.pdf",
    po_number: "MWF-7721",
    customer: "Midwest Fabrication LLC",
    buyer: "Sam Ortiz",
    email: "sam@mwfab.example",
    lines: [
      ["OC-BENCH-05", "Industrial workbench 5", 2, 695.0],
      ["OC-CART-12", "Heavy-duty steel cart 12", 6, 600.0],
    ],
    ship: "2026-01-28",
  },
  {
    file: "mockprod-harbor-logistics-po-3310.pdf",
    po_number: "HLI-3310",
    customer: "Harbor Logistics Inc",
    buyer: "Jordan Lee",
    email: "jlee@harborlog.example",
    lines: [
      ["OC-SHELF-72", 'Boltless shelving 72"', 12, 856.0],
      ["OC-CART-20", "Heavy-duty steel cart 20", 3, 700.0],
    ],
    ship: "2026-03-01",
  },
];

async function writePdf(sample) {
  const subtotal = sample.lines.reduce((s, l) => s + l[2] * l[3], 0);
  const tax = Math.round(subtotal * 0.07 * 100) / 100;
  const freight = 125;
  const total = subtotal + tax + freight;
  const path = join(outDir, sample.file);

  await mkdir(outDir, { recursive: true });

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const stream = createWriteStream(path);
    doc.pipe(stream);

    doc.fontSize(20).text("PURCHASE ORDER", { align: "right" });
    doc.moveDown();
    doc.fontSize(11).text(`PO Number: ${sample.po_number}`);
    doc.text(`Date: 2026-01-10`);
    doc.text(`Ship date requested: ${sample.ship}`);
    doc.moveDown();
    doc.text(`Vendor: MockProd`);
    doc.text(`Customer: ${sample.customer}`);
    doc.text(`Buyer: ${sample.buyer}`);
    doc.text(`Email: ${sample.email}`);
    doc.moveDown();
    doc.text("Ship to:");
    doc.text("2200 Steel Rd, Gary, IN 46402");
    doc.moveDown();
    doc.text("Line items:");
    sample.lines.forEach(([sku, desc, qty, unit]) => {
      const lt = qty * unit;
      doc.text(
        `${sku} — ${desc} | Qty ${qty} @ $${unit.toFixed(2)} = $${lt.toFixed(2)}`,
      );
    });
    doc.moveDown();
    doc.text(`Subtotal: $${subtotal.toFixed(2)}`);
    doc.text(`Tax: $${tax.toFixed(2)}`);
    doc.text(`Freight: $${freight.toFixed(2)}`);
    doc.text(`Total: $${total.toFixed(2)}`);

    doc.end();
    stream.on("finish", () => resolve(path));
    stream.on("error", reject);
  });
}

for (const s of samples) {
  const p = await writePdf(s);
  console.log("Wrote", p);
}