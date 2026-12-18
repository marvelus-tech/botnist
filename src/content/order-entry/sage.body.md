# Sage ERP manual customer PO entry from PDF and email

### Who should read this guide?

This guide is for US operators on **Sage 100**, **Sage Intacct**, or **Sage X3** who sell B2B and still turn customer purchase orders into **sales orders** by hand.

The PO arrives as a PDF attachment, a scanned image, an Excel file, or text in the email body. Someone in customer service or inside sales opens Sage, creates an order, types the customer reference, and enters each line: item, quantity, UOM, price, ship-to, requested date.

If you also run work orders or production orders off that sales order (common in Sage 100 manufacturing), a typo at entry becomes a shop floor problem, not just an AR dispute.

### What does the manual workflow look like in each Sage product?

The screen names differ. The human steps rhyme.

**Sage 100**

- Create a sales order in Sales Order Entry (or related module your partner configured).
- Enter customer, PO number, ship-to, line items, prices, and warehouses.
- For manufacturing, release drives work order creation depending on setup.

A 2025 Reddit project describes CSRs keying **customer POs into Sage 100** to generate sales orders and work orders, with extraction already solved in Excel but **no automated post** ([r/Sage 1m5omdp](https://www.reddit.com/r/Sage/comments/1m5omdp/looking_for_sage_consultant_po_automation_project/)).

**Sage Intacct**

- Order Entry workflow often starts with quotes, but incoming buyer POs still land as manual sales orders under Order Entry > Transactions ([Intacct sales order help](https://www.intacct.com/ia/docs/en_US/help_action/Order_Entry/Using_Order_Entry/Transactions/Types_of_transactions/sales-order.htm)).
- Purchasing module handles vendor POs; customer-facing order entry is a separate muscle.

Teams sometimes maintain a **second system** for purchasing POs and re-key into Intacct ([r/intacct 1o0v58c](https://www.reddit.com/r/intacct/comments/1o0v58c/purchase_orders/)). That is duplicate entry between apps, not unlike PDF to Sage pain.

**Sage X3**

- Customer PO reference maps to **CUSORDREF** on table SORDER ([Sage X3 Community Hub](https://communityhub.sage.com/sage-global-solutions/sage_x3/f/data-management-and-analytics/244635/custom-reports)).
- API exposes `customerOrderReference` on SalesOrder for approved writes ([Sage X3 API](https://developer.sage.com/x3/apis/x3/2026.02/x3-main-2026-11-16-v650170/types/salesorder)).

CSR still types lines unless you add a partner automation or custom integration.

### Why is PDF and email intake harder than EDI or a customer portal?

1. **Layout variance:** Hundreds of customer-specific formats ([r/supplychain 1mg95yn](https://www.reddit.com/r/supplychain/comments/1mg95yn/anyone_find_a_way_to_cut_down_on_all_the_manual/)).
2. **Channel sprawl:** Email, WhatsApp, text, phone notes for the same customer.
3. **Reference chaos:** Customer PO numbers do not match your internal numbering; Sage 100 users add UDF/reference fields to search later ([r/sage100 1gws4wp](https://www.reddit.com/r/sage100/comments/1gws4wp/does_sage_100_have_a_reference_field_in_po_entry/)).
4. **Line ambiguity:** Customer SKU vs your item code; superseded parts; kit vs component.
5. **Revision risk:** Buyer sends updated PO; first version already keyed.

Procurement threads show one-person shops cutting **60 to 120 POs per week** in Sage 100 with manual email quotes and PO email-backs ([r/procurement 1kgiy7b](https://www.reddit.com/r/procurement/comments/1kgiy7b/how_are_you_guys_managing_quotes_and_orders_from/)). Customer sales order desks at distributors see similar volume with more line detail.

### Can OCR or ChatGPT replace the Sage keystrokes?

Partially, never completely unattended.

The r/Sage automation thread author used **Azure Form Recognizer** to Excel with a dozen formats working. The gap is **authorized posting into Sage 100** without line-by-line paste.

A commenter on the same thread runs production BOI from predefined PDF/Excel/Outlook layouts and warns AI can read better than rules **or** hallucinate lines; regulation kept AI in test ([r/Sage 1m5omdp](https://www.reddit.com/r/Sage/comments/1m5omdp/looking_for_sage_consultant_po_automation_project/)).

Side project discussions on PO parsers note distributors still retype 20 to 40 orders daily. Savings come when staff **review only low-confidence fields**, not when they rubber-stamp the whole table ([r/SideProject 1s9j4t7](https://www.reddit.com/r/SideProject/comments/1s9j4t7/po_parser_for_parts_distributors_who_still_retype/)).

That is the BOTNIST pattern: **AI reads. Code writes. Your team approves.**

### What are the technical paths to write an approved order into Sage?

| Sage product | Common automation paths | What you still need |
| --- | --- | --- |
| Sage 100 | Visual Integrator (VI), BOI, partner SDK | File layout or object map; error handling; test company |
| Sage Intacct | Web Services API, Platform Services | Dimension tags, entity, price list, inventory or non-inventory items |
| Sage X3 | Web services / REST SalesOrder API | Site, customer, product, CUSORDREF, line sites |

Forum consensus on Sage 100: **VI is enough** if Excel columns are stable ([r/Sage 1m5omdp](https://www.reddit.com/r/Sage/comments/1m5omdp/looking_for_sage_consultant_po_automation_project/)). BOI fits multi-step logic (split lines, work orders, credit hold).

Do not start with the tool. Start with **approved data shape** your reviewer sees before write.

### What should a human approval screen include?

Treat this as your functional spec.

**Header checks**

- Sold-to customer and ship-to match PO, not last order memory.
- Customer PO number matches buyer document (and revision).
- Requested ship date, carrier instructions, incoterms if used.

**Line checks**

- Item code cross-reference per customer catalog.
- Quantity and UOM converted to Sage stocking UOM.
- Unit price vs contract, quote, or last approved price.
- Warehouse / site (X3) or Sage 100 warehouse per line.

**Totals**

- Extended lines tie to PO subtotal within tolerance.
- Tax and freight rules consistent with ship-to state.

**Duplicates**

- No open sales order with same customer PO reference.

Only after approval should VI, BOI, or API run. Failed writes should surface to the same queue, not a generic IT inbox.

### How do Sage 100, Intacct, and X3 differ for rollout?

**Sage 100** mid-market manufacturers

- Often the deepest custom fields and work order tie-in.
- Pilot on one customer family with stable PDFs.
- Use VI for first production writes; keep manual path for exceptions.

**Sage Intacct** multi-entity distributors

- Watch entity, location, and dimension tags on each line.
- Separate role permissions: reviewer vs poster.
- Intacct audit trail rewards documenting approver on external intake ID.

**Sage X3** process manufacturers and complex sites

- CUSORDREF must align with customer EDI or PDF for ASN and invoice disputes.
- Line-level site and lot attributes may need manual exception rules.
- API posting helps when VI file drops feel brittle across environments.

One article cannot replace a partner scoping call, but the **intake and approval layer is shared** across all three.

### Why not buy a generic OCR or order portal?

Category tools help **read** documents. Forums complain when:

- Every order still needs full manual read (review fatigue).
- Wrong SKUs slip when CSRs stop checking ([r/supplychain qtfa2n](https://www.reddit.com/r/supplychain/comments/qtfa2n/maybe_not_exactly_supply_chain_but_how_do_you/)).
- Export formats still need massaging before Sage accepts them.

Portals fail when small customers refuse logins (same story as NetSuite wholesale threads). Email and PDF remain.

BOTNIST is not selling OCR. It is selling **governed automation**: your Sage stays; the inbox bridge gets smarter with staff approval required.

### What metrics prove the project worked?

Measure operations, not demo accuracy.

- Median minutes from PO arrival to approved Sage order.
- Percent of fields auto-filled vs touched by a human.
- Order entry errors per 100 orders (credits, re-ships, line corrections).
- CSR overtime or avoided headcount on the desk.
- Time to onboard a new customer PO format (should fall with template learning).

Re-measure at 30, 60, and 90 days if you engage a build partner with a retainer.

### What are the most common Sage order entry mistakes from PDFs?

These show up in credit memos and shop floor rework, not in the CSR training deck.

1. **Ship-to copied from the last order** instead of the PO header block. Common when buyers use a corporate template but ship to a branch.
2. **Customer part number typed as your item code** without cross-reference validation.
3. **Case vs each confusion** on quantity, especially for Sage 100 UOM tables that do not match how the buyer writes "CS" or "EA."
4. **Promo price on the PO** that never made it into Sage price lists or Intacct contract pricing.
5. **Blanket PO line** interpreted as a one-time release, or the opposite.
6. **Duplicate customer PO** keyed twice because the email thread forwarded the same PDF on Monday and Thursday.

An approval screen that highlights deltas against the last order, not only against master data, catches classes of error OCR alone will miss.

### Where should you start this quarter?

1. Collect **30 real POs** across your top ten customers (PDF + email).
2. Time your CSRs: header only vs full line entry.
3. List **write path**: VI file, BOI, or API per Sage product.
4. Define exception rules: price override, new ship-to, new item, credit hold.
5. Run a pilot on one product line or region before national roll.

If leadership does not yet know how many hours retyping costs, a confidential [staff automation assessment](https://botnist.com/assessment) interviews the desk and ranks repeat work in dollars before anyone sells you integration hours.

### See the approve-before-post pattern

**[Sample order entry workflow](https://botnist.com/sample-order-entry)** (interactive demo on customer PO review).

More ERP spokes and hub context: **[Order entry automation](https://botnist.com/order-entry)**.

Ready to scope Sage 100 VI, Intacct API, or X3 posting with human approval: **[Hire BOTNIST](https://botnist.com/hire)**.

---
