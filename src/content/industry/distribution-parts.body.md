Parts, MRO, and industrial distributors match supersessions, core charges, branch stock, and customer-specific pricing on every purchase order. Buyers still email PDFs. ERP sales orders in Sage, Epicor, NetSuite, or Prophet 21 still need correct line part numbers before the counter or warehouse releases stock.

This note sits under the [distribution order entry guide](/distribution). For the shared BOTNIST pattern, start at the [order entry hub](/order-entry).

## Parts-specific intake failures

**Supersession chains.** The PO references a part number your catalog replaced two revisions ago. CSRs search alternates in a side spreadsheet while the line timer runs.

**Core and exchange lines.** Headers look like simple quantity times price; buried rows carry core deposits that downstream invoicing expects.

**Branch availability checks.** The CSR retypes into ERP while toggling branch inventory in another window.

**Customer stock numbers.** Buyer CN mapping to your SKU is tribal knowledge on the desk, not always in the ERP cross-reference UI.

**Will-call and hot-shot routing.** Instructions live in subject lines or the PDF footer, not in ship-via codes.

## Why autopost OCR hurts parts counters

A wrong supersession ships obsolete stock or triggers return loops that cost margin and trust. Human-reviewed extraction with explicit flags on unmatched lines fits how experienced counter staff already work, without forcing buyers onto a new portal.

## ERP spokes to read first

| Stack | Guide |
| --- | --- |
| Prophet 21 / Epicor | [Epicor inbox bottleneck](/order-entry/epicor) |
| Sage distribution | [Sage manual PO entry](/order-entry/sage) |
| NetSuite corporate | [PDF to NetSuite sales order](/order-entry/netsuite) |
| Branch QuickBooks | [QuickBooks sales order from PDF](/order-entry/quickbooks) |

Read [why OCR needs human review](/order-entry/ocr-needs-human-review) before wiring unattended post from scan tools.

## Measure hours and book evidence

Use the [hours calculator](/order-entry/hours-calculator) with branch order counts and minutes per PO including lookup time. Illustrative output helps compare overtime on counter rush hours to fixing intake.

[Book assessment](/hire?interest=staff-assessment) when you want confidential interviews and ranked hours without naming staff in the leadership report.

## Cross-links

- [Food distributor angle](/distribution/food)
- [Manufacturing ties](/manufacturing)
- [Sample workflow](/sample-order-entry)