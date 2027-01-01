import type { ExtractedPo } from "@/lib/types";

export interface EmailDraftFields {
  to: string;
  subject: string;
  body: string;
}

export function confirmationEmailDraft(data: ExtractedPo): EmailDraftFields {
  const first = data.buyer_name.split(" ")[0] || data.buyer_name;
  return {
    to: data.buyer_email || "buyer@example.com",
    subject: `MockProd: Purchase order ${data.po_number} received`,
    body: `Hi ${first},

We received purchase order ${data.po_number} dated ${data.po_date}.

Ship-to: ${data.ship_to || "(on file)"}
Requested ship date: ${data.requested_ship_date}
Order total: $${data.total.toFixed(2)}

Thank you for your business.

MockProd Purchasing
orders@mockprod.example`,
  };
}

export function clarificationMissingShipDraft(
  data: ExtractedPo,
): EmailDraftFields {
  const first = data.buyer_name.split(" ")[0] || data.buyer_name;
  return {
    to: data.buyer_email || "buyer@example.com",
    subject: `Need delivery address for PO ${data.po_number}`,
    body: `Hi ${first},

We parsed PO ${data.po_number}, but the ship-to address did not come through on our side.

Please reply with the full delivery location (dock, suite, or plant code). We will hold the order in review until we have it.

Nothing is entered in our ERP until you confirm.

MockProd Purchasing`,
  };
}

export function defaultEmailDraft(data: ExtractedPo): string {
  return confirmationEmailDraft(data).body;
}