import PDFDocument from "pdfkit";
import { createWriteStream } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, "../seed-assets/sample-pos");

function price(part) {
  const cart = part.match(/^OC-CART-(\d+)$/);
  if (cart) return 450 + Number(cart[1]) * 12.5;
  const shelf = part.match(/^OC-SHELF-(\d+)$/);
  if (shelf) return 280 + Number(shelf[1]) * 8;
  const bench = part.match(/^OC-BENCH-(\d+)$/);
  if (bench) return 620 + Number(bench[1]) * 15;
  return 0;
}

function totals(lines, freight) {
  const subtotal = lines.reduce((s, l) => s + l.qty * l.unit, 0);
  const tax = Math.round(subtotal * 0.07 * 100) / 100;
  return { subtotal, tax, freight, total: subtotal + tax + freight };
}

async function writePdf(path, build) {
  await mkdir(outDir, { recursive: true });
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: "LETTER" });
    const stream = createWriteStream(path);
    doc.pipe(stream);
    build(doc);
    doc.end();
    stream.on("finish", () => resolve(path));
    stream.on("error", reject);
  });
}

/** Midwest — clean corporate PDF */
async function midwestClean() {
  const lines = [
    { sku: "OC-CART-04", desc: "Heavy-duty steel cart, model 4", qty: 6 },
    { sku: "OC-SHELF-56", desc: 'Boltless shelving unit, 56" wide', qty: 4 },
  ].map((l) => ({ ...l, unit: price(l.sku) }));
  const { subtotal, tax, freight, total } = totals(lines, 185);
  const path = join(outDir, "mockprod-midwest-fabrication-po-7721.pdf");
  await writePdf(path, (doc) => {
    doc.rect(50, 40, 512, 60).fill("#f0ede6");
    doc.fillColor("#0a0a0a");
    doc.fontSize(22).text("Midwest Fabrication LLC", 60, 55);
    doc.fontSize(10).text("2200 Steel Rd · Gary, IN 46402", 60, 82);
    doc.fontSize(18).text("PURCHASE ORDER", 400, 55, { align: "right", width: 150 });
    doc.moveDown(2);
    doc.fontSize(10);
    doc.text("Vendor: MockProd / Oakmere Carts", 50, 130);
    doc.text("PO number: MWF-7721", 350, 130);
    doc.text("Date: November 18, 2026", 350, 145);
    doc.text("Terms: Net 30", 350, 160);
    doc.text("Buyer: Chris Nolan · chris.nolan@midwestfab.example", 50, 160);
    doc.moveDown();
    doc.text("Bill to: Midwest Fabrication LLC, 2200 Steel Rd, Gary, IN 46402");
    doc.text("Ship to: 2200 Steel Rd, Receiving Dock B, Gary, IN 46402");
    doc.text("Requested ship date: December 15, 2026");
    doc.moveDown();
    const y0 = doc.y;
    doc.font("Helvetica-Bold").text("Part", 50, y0);
    doc.text("Description", 120, y0);
    doc.text("Qty", 340, y0);
    doc.text("Unit", 380, y0);
    doc.text("Extended", 460, y0);
    doc.font("Helvetica");
    let y = y0 + 18;
    for (const l of lines) {
      const ext = l.qty * l.unit;
      doc.text(l.sku, 50, y);
      doc.text(l.desc, 120, y, { width: 200 });
      doc.text(String(l.qty), 340, y);
      doc.text(`$${l.unit.toFixed(2)}`, 380, y);
      doc.text(`$${ext.toFixed(2)}`, 460, y);
      y += 16;
    }
    doc.moveDown(2);
    doc.text(`Subtotal: $${subtotal.toFixed(2)}`, { align: "right" });
    doc.text(`Indiana tax (7%): $${tax.toFixed(2)}`, { align: "right" });
    doc.text(`Freight prepaid: $${freight.toFixed(2)}`, { align: "right" });
    doc.font("Helvetica-Bold").text(`PO total: $${total.toFixed(2)}`, { align: "right" });
  });
  console.log("Wrote", path);
}

/** Harbor — scan-style */
async function harborScan() {
  const lines = [
    { sku: "OC-SHELF-72", desc: "Boltless shelving 72", qty: 3 },
    { sku: "OC-CART-20", desc: "Steel cart model 20", qty: 2 },
  ].map((l) => ({ ...l, unit: price(l.sku) }));
  const { subtotal, tax, freight, total } = totals(lines, 210);
  const path = join(outDir, "mockprod-harbor-logistics-po-4418-scan.pdf");
  await writePdf(path, (doc) => {
    doc.rect(0, 0, 612, 792).fill("#d8d4cb");
    doc.save();
    doc.translate(55, 70);
    doc.rotate(-1.2);
    doc.rect(0, 0, 500, 620).fill("#f7f5ef");
    doc.fillColor("#2a2a2a");
    doc.fontSize(14).text("HARBOR LOGISTICS INC.", 20, 20);
    doc.fontSize(9).text("88 Dock St, Baltimore MD", 20, 38);
    doc.fontSize(11).text("PURCH ORD  HLI-4418", 20, 70);
    doc.text("DATE 10/28/2026    TERMS NET 45", 20, 88);
    doc.text("VENDOR: MOCKPROD", 20, 106);
    doc.text("SHIP: WHSE 3 — 88 Dock St Baltimore MD", 20, 124);
    doc.text("REQ SHIP 11/22/2026", 20, 142);
    doc.text("BUYER JORDAN LEE  jlee@harborlog.example", 20, 160);
    doc.moveDown();
    let y = 185;
    for (const l of lines) {
      doc.text(
        `${l.sku}  ${l.desc}  QTY ${l.qty}  @ ${l.unit.toFixed(2)}  = ${(l.qty * l.unit).toFixed(2)}`,
        20,
        y,
      );
      y += 14;
    }
    y += 10;
    doc.text(`SUBTOTAL ${subtotal.toFixed(2)}`, 20, y);
    doc.text(`TAX ${tax.toFixed(2)}`, 20, y + 14);
    doc.text(`FREIGHT ${freight.toFixed(2)}`, 20, y + 28);
    doc.text(`TOTAL USD ${total.toFixed(2)}`, 20, y + 42);
    doc.restore();
    doc.fillColor("#888").fontSize(8).text("SCANNED COPY — RECEIVING", 420, 720, { rotate: -12 });
  });
  console.log("Wrote", path);
}

/** Test Company B — email body printed to PDF */
async function tcbEmail() {
  const lines = [
    { sku: "OC-CART-18", desc: "Heavy-duty cart model 18", qty: 2 },
    { sku: "OC-SHELF-60", desc: 'Shelving unit 60"', qty: 4 },
  ].map((l) => ({ ...l, unit: price(l.sku) }));
  const { subtotal, tax, freight, total } = totals(lines, 142);
  const path = join(outDir, "mockprod-test-company-b-po-10482-email.pdf");
  await writePdf(path, (doc) => {
    doc.fontSize(10).fillColor("#0a0a0a");
    doc.text("---------- Forwarded message ---------", 50, 50);
    doc.text("From: Dana Reeves <dana.reeves@testcompanyb.example>", 50, 68);
    doc.text("Date: Wed, Nov 5, 2026 at 9:14 AM", 50, 82);
    doc.text("Subject: PO 10482 — carts and shelving for Cleveland", 50, 96);
    doc.text("To: orders@mockprod.example", 50, 110);
    doc.moveDown();
    doc.text("Hi MockProd team,", 50, 140);
    doc.text(
      "Please enter the following as our PO TCB-10482. Net 30. Ship to our Cleveland receiving bay.",
      50,
      158,
      { width: 480 },
    );
    doc.moveDown();
    let y = 200;
    for (const l of lines) {
      doc.text(
        `· ${l.qty} EA ${l.sku} — ${l.desc} @ $${l.unit.toFixed(2)} = $${(l.qty * l.unit).toFixed(2)}`,
        50,
        y,
      );
      y += 16;
    }
    y += 8;
    doc.text(`Subtotal: $${subtotal.toFixed(2)}`, 50, y);
    doc.text(`Tax: $${tax.toFixed(2)}`, 50, y + 14);
    doc.text(`Freight: $${freight.toFixed(2)}`, 50, y + 28);
    doc.text(`Total: $${total.toFixed(2)}`, 50, y + 42);
    doc.text("Ship-to: 100 Demo Way, Receiving, Cleveland, OH 44101", 50, y + 64);
    doc.text("Need receipt ack when entered. Thanks, Dana", 50, y + 82);
  });
  console.log("Wrote", path);
}

/** Ridge Cast — legacy monospaced printout */
async function ridgeLegacy() {
  const lines = [
    { sku: "OC-BENCH-04", desc: "Assembly bench 4", qty: 2 },
    { sku: "OC-SHELF-48", desc: 'Shelving 48"', qty: 5 },
    { sku: "OC-CART-12", desc: "Cart model 12", qty: 3 },
  ].map((l) => ({ ...l, unit: price(l.sku) }));
  const { subtotal, tax, freight, total } = totals(lines, 165);
  const path = join(outDir, "ridge-po-9033.txt.pdf");
  await writePdf(path, (doc) => {
    doc.font("Courier").fontSize(10).fillColor("#0a0a0a");
    doc.text("RIDGE CAST INDUSTRIES", 50, 50);
    doc.text("PURCHASE ORDER  RCI-9033", 50, 66);
    doc.text("DATE: 2026-10-14    TERMS: 2% 10 Net 30", 50, 82);
    doc.text("BUYER: Pat Nguyen  orders@ridgecast.example", 50, 98);
    doc.moveDown();
    doc.text("SHIP TO: 400 Foundry Ln, Bay 2, Erie, PA 16501", 50, 130);
    doc.text("SHIP VIA: Will call    NEED BY: 2026-11-08", 50, 146);
    doc.moveDown();
    let y = 178;
    doc.text("LINE  QTY  UNIT  PART NO      DESCRIPTION              AMOUNT", 50, y);
    y += 14;
    lines.forEach((l, i) => {
      const amt = l.qty * l.unit;
      doc.text(
        `${String(i + 1).padStart(4)} ${String(l.qty).padStart(3)} EA ${l.sku.padEnd(12)} ${l.desc.slice(0, 22).padEnd(22)} ${amt.toFixed(2)}`,
        50,
        y,
      );
      y += 12;
    });
    y += 8;
    doc.text(`SUBTOTAL ${subtotal.toFixed(2)}`, 350, y);
    doc.text(`PA TAX ${tax.toFixed(2)}`, 350, y + 12);
    doc.text(`FREIGHT ${freight.toFixed(2)}`, 350, y + 24);
    doc.text(`TOTAL ${total.toFixed(2)}`, 350, y + 36);
    doc.text("CONFIDENTIAL PRICING — internal use only", 50, y + 56);
  });
  console.log("Wrote", path);
}

await midwestClean();
await harborScan();
await tcbEmail();
await ridgeLegacy();