<!--
SEO analysis (not rendered):
- Primary intent: explain why OCR/scan-to-ERP needs human review; failure modes for ops buyers
- Target queries: OCR purchase order ERP review, scan to ERP errors, human in the loop order entry
- Meta: 155 chars, unique
- Internal links: /order-entry, /sample-order-entry, /assessment, /hire
- FAQ schema: 6 question H2s
-->

# Why OCR and PO Scanning Still Need Human Review Before ERP Posting

Purchase order scanning projects start with a compelling demo: drop a PDF, fields appear, sales order saves, pick ticket prints. Six months later, customer service still opens every order, but now they click through OCR screens instead of typing from scratch. Warehouse reports **mis-ships**. Finance finds credits tied to wrong ship-to or unit of measure. Leadership asks why headcount did not drop.

The technology often worked. The **process design** treated review as optional. Mid-market distributors and manufacturers on r/supplychain and r/SAP describe the same arc: OCR is fast at extraction, terrible at **accountability** when approvers rubber-stamp queues ([ESKER experience](https://www.reddit.com/r/supplychain/comments/qtfa2n/maybe_not_exactly_supply_chain_but_how_do_you/)).

This guide covers **failure modes**, **lazy approval**, and how to keep a **human gate** before your ERP posts inventory and revenue.

## What do OCR and PO scanning tools actually do?

Most scan-to-ERP products combine:

- **Document capture** (email, folder, scanner, fax OCR).
- **Field extraction** via template zones, classical OCR, or model-based reading.
- **Mapping** to ERP sales order fields (customer, ship-to, lines, UOM, price).
- **Posting** through API, import file, or screen automation.

SAP teams experimenting with **Document AI on BTP** report big savings when classification and extraction feed validation rules, with **only edge cases** routed to people ([SAP Document AI PO thread](https://www.reddit.com/r/SAP/comments/1t3i5p0/a_use_case_for_sap_document_ai_purchase_order/)). The important phrase is **edge cases routed to people**, not zero touch.

An n8n-based PO pipeline shared in 2026 makes the architecture explicit: Mistral OCR proposes lines, a **custom frontend** forces Approve, Edit, or Flag, and only then does data hit staging for the ERP ([human-in-the-loop PO pipeline](https://www.reddit.com/r/n8n/comments/1tieu9e/built_an_aidriven_potoerp_pipeline_using_n8n/)). Commenters note that pure auto pipelines fail internal audit at most organizations.

BOTNIST uses the same contract for mid-market ERPs: [**read, check, approve**](https://botnist.com/sample-order-entry) before post.

## Why does extraction accuracy not equal order accuracy?

Correct characters on the PDF are necessary. They are not sufficient. ERP posting requires:

| Step | What breaks without review |
| --- | --- |
| Customer resolution | "ABC LLC" on PDF vs "ABC LLC - East" in CRM |
| Ship-to selection | Suite numbers, construction sites, will-call |
| Item match | Buyer part number vs your SKU, supersessions |
| UOM and pack size | Each, case, pallet interpreted wrong |
| Price and allowances | Contract price, promo, freight terms |
| Credit and allocation | Holds that PDFs never mention |

A SAP practitioner on the Document AI thread warns that **vendor name fuzzy match** without per-vendor alias tables either over-matches or floods exceptions, and that **tax codes** rarely appear on POs ([field-level confidence comment](https://www.reddit.com/r/SAP/comments/1t3i5p0/a_use_case_for_sap_document_ai_purchase_order/)). Document-level "95% confidence" hides a single wrong quantity on line seven.

NetSuite consultants advising on DocParser-style builds stress that **each customer layout** needs training, and that asking buyers for **CSV imports or portals** may beat brittle scraping ([PDFs from email to NetSuite](https://www.reddit.com/r/Netsuite/comments/1fi6be0/need_suggestions_on_how_to_turn_pdfs_from_emails/)).

## What are the common OCR failure modes before post?

**Layout drift.** Buyer changes logo block or adds a comment line; zones read freight as SKU.

**Scanned noise.** Fax and phone photos defeat classical OCR; models guess characters.

**Multi-page tables.** Continuation pages drop rows or duplicate headers.

**Handwritten annotations.** "Ship Monday" in margin does not land in ship date field.

**Embedded instructions.** "Use old part number" buried in notes.

**Duplicate PO resends.** Same PDF ingested twice becomes two sales orders.

**Wrong document type.** Quote or pro forma treated as firm PO.

r/edi veterans note PDF-to-structured-data is **terribly error prone** unless partners use your template, which they will not ([PDF to EDI thread](https://www.reddit.com/r/edi/comments/1br02xy/pdf_to_edi_recommendations/)). AI reduces setup time; it does not remove ambiguity.

## What is review fatigue and lazy approval?

Review fatigue happens when:

- Every order shows **fifty fields** even when only two differ from default.
- UI does not **highlight low-confidence** fields; humans scan everything.
- SLA pressure rewards **fast clicks** over correct clicks.
- Night shift approves without warehouse context.

The r/supplychain ESKER user quoted earlier lists three outcomes after a year: **every order still reviewed**, **errors when CSC gets lazy**, and **a lot of mis-shipments** ([same supplychain thread](https://www.reddit.com/r/supplychain/comments/qtfa2n/maybe_not_exactly_supply_chain_but_how_do_you/)). Another user with Esker into SAP says verification is faster than typing, which is real savings **only if verification is real**.

Lazy approval is the habit of approving when the screen "looks about right." It is invisible in OCR vendor ROI slides. It shows up in:

- **Pick shorts** on configured items.
- **Invoices disputed** on price or quantity.
- **Customer scorecards** on order accuracy.

## How should human review work before ERP posting?

Design for **exception-first** work, not rereading the whole PO.

### 1. Field-level confidence, not document-level green checkmarks

Route only lines or fields below threshold. A side project PO parser for parts distributors argues savings appear when staff review **low-confidence fields only** ([PO parser thread](https://www.reddit.com/r/SideProject/comments/1s9j4t7/po_parser_for_parts_distributors_who_still_retype/)).

### 2. Side-by-side source and proposal

PDF or email snippet next to proposed ERP lines. No approve button without visible source context.

### 3. Business rules before the human

Block post on:

- Unknown SKU or ship-to.
- Price outside contract band.
- Credit hold flags.
- Duplicate PO number for customer.

Humans then fix **exceptions**, not basics.

### 4. Reason codes on reject

Pricing, invalid ship-to, obsolete SKU, qty break mismatch. Feeds monthly tuning of matchers.

### 5. Segregation of duties

Matcher tuning vs approve-to-post vs master data edits. Same pattern finance uses on payables capture.

### 6. Audit log on the ERP transaction

Source filename, extraction version, approver, timestamps. Required for internal audit and for tuning alias tables.

## Can autopost ever be safe?

Sometimes, for narrow slices:

- Single customer, **fixed layout**, system-generated PDF.
- Small SKU catalog with **no substitutions**.
- **Drop-ship** where your ERP does not allocate inventory.

Even then, teams on r/ERP discussing raw PO automation still emphasize **validate then create sales order** ([automating raw POs](https://www.reddit.com/r/ERP/comments/1ml6bfp/automating_raw_purchase_orders_into_erpready/)). Autopost without monitoring is a bet that layouts and masters never change.

For mixed mid-market books, default to **approve all** until metrics prove a slice is boring.

## What metrics prove review is working?

Track weekly:

- **First-pass yield**: percent approved without edits.
- **Edit type breakdown**: SKU vs ship-to vs price vs qty.
- **Time in queue** per order.
- **Mis-ship or credit rate** tagged to entry error.
- **Duplicate order rate** from intake.

If first-pass yield climbs while mis-ships fall, you can consider **auto-release rules** on narrow customer SKUs. If approvers speed up but mis-ships rise, you have lazy approval.

## How does BOTNIST fit without another OCR shelfware login?

BOTNIST is not a generic OCR license. It is an **order entry bridge** aligned to your ERP:

- Reads customer PO PDFs and email intake you already have.
- Maps to your sales order shape with **confidence flags**.
- Forces **human approval** before post.
- Maintains mappings when buyers change layouts ([**order entry hub**](https://botnist.com/order-entry)).

Try the interactive queue on the [sample order entry workflow](https://botnist.com/sample-order-entry). Quantify repeat work in a [Business Assessment](https://botnist.com/assessment). [Book a chat](https://botnist.com/hire) when you are ready.

## How is this different from "we already own capture software"?

You may already pay for document capture on AP or a legacy Esker-style stack. Order-to-cash differs:

- **Outbound revenue** and availability matter more than invoice timing.
- **Customer-specific** part numbers dominate matching.
- CSRs face **call-backs** when picks fail; AP rarely gets that pressure.

Reusing capture engines can work. The missing piece is often **order desk UX and ERP write rules**, not another OCR engine.

## Who should approve orders before post?

Approvers should be people who already own **order accuracy**, not whoever is online:

- **Order desk CSRs** for ship-to, SKU, and qty exceptions.
- **Pricing or contract desk** when extracted price breaks bands (often a queue, not a phone call).
- **Credit** when holds block release; the review UI should show the hold reason, not hide it behind a generic error.

Rotating "whoever clicks approve" between untrained roles recreates lazy approval. Keep the queue **role-based** with escalation when the same customer hits the same exception three times in a week. That pattern feeds matcher tuning without blaming individuals.

## When should you keep typing instead of scanning?

Stay manual or pilot small when:

- Volume is below the threshold where review queues pay back.
- ERP migration is active and **item masters change weekly**.
- Every order needs engineering configuration before release.

Move to read-plus-review when hiring another data entry clerk is the proposed "automation" plan.

## Conclusion

OCR and PO scanning shorten the path from PDF to structured data. They do not remove the need for a **human decision** before inventory and revenue move. Failure modes are predictable: layout drift, weak matching, review fatigue, lazy approval. The fix is governance: exception-first UI, business rules, audit logs, and metrics on mis-ships, not autopost marketing.

**Next step:** See approve-then-post on the [sample order entry workflow](https://botnist.com/sample-order-entry), read ERP guides on the [order entry hub](https://botnist.com/order-entry), and book a [Business Assessment](https://botnist.com/assessment) to size review workload on your redacted POs.