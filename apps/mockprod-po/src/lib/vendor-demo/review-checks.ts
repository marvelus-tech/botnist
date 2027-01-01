import type {
  SupplierReplyEmail,
  ValidationChipLite,
  VendorReviewIssue,
} from "@/lib/vendor-demo/types";

const ISSUE_CHIPS: Record<
  VendorReviewIssue,
  Omit<ValidationChipLite, "id"> & { id: string }
> = {
  wrong_po_match: {
    id: "MATCH",
    label: "PO match",
    status: "fail",
    detail: "Reply thread linked to a different PO.",
  },
  date_past_job: {
    id: "JOBDATE",
    label: "Job date",
    status: "fail",
    detail: "Promised date is after the job need-by.",
  },
  partial_quantity: {
    id: "QTY",
    label: "Quantity",
    status: "warn",
    detail: "Supplier confirmed less than the full order.",
  },
  bounced_email: {
    id: "EMAIL",
    label: "Recipient",
    status: "fail",
    detail: "Follow-up bounced — fix the address before sending.",
  },
  erp_timeout: {
    id: "ERP",
    label: "ERP write",
    status: "fail",
    detail: "Global Shop did not acknowledge the update.",
  },
};

export function chipsFromReply(reply: SupplierReplyEmail): ValidationChipLite[] {
  const e = reply.extracted;
  const chips: ValidationChipLite[] = [];

  if (e.interpretation === "firm_confirmation") {
    chips.push({
      id: "INTERP",
      label: "Firm confirmation",
      status: "pass",
      detail: "Ship date and carrier extracted.",
    });
    if (e.tracking) {
      chips.push({
        id: "TRACK",
        label: "Tracking",
        status: "pass",
        detail: e.tracking,
      });
    }
  } else if (e.interpretation === "acknowledgement_only") {
    chips.push({
      id: "INTERP",
      label: "Acknowledged, no date",
      status: "warn",
      detail: "Reply does not promise a ship date yet.",
    });
  } else if (e.interpretation === "date_change") {
    chips.push({
      id: "INTERP",
      label: "Date change",
      status: "warn",
      detail: "Supplier moved the dispatch date.",
    });
  } else if (e.interpretation === "partial_qty") {
    chips.push({
      id: "INTERP",
      label: "Partial quantity",
      status: "warn",
      detail: `${e.quantityConfirmed ?? "?"} of ${e.quantityOrdered} confirmed.`,
    });
  }

  return chips;
}

export function chipsFromIssues(issues: VendorReviewIssue[]): ValidationChipLite[] {
  return issues.map((issue) => ({ ...ISSUE_CHIPS[issue] }));
}

export function mergeReviewChips(
  reply: SupplierReplyEmail | null,
  issues: VendorReviewIssue[],
): ValidationChipLite[] {
  const byId = new Map<string, ValidationChipLite>();
  if (reply) {
    for (const c of chipsFromReply(reply)) byId.set(c.id, c);
  }
  for (const c of chipsFromIssues(issues)) {
    byId.set(c.id, c);
  }
  return [...byId.values()];
}

export function approveBlocked(
  checks: ValidationChipLite[],
  issues: VendorReviewIssue[],
): boolean {
  if (issues.length > 0) return true;
  return checks.some((c) => c.status === "fail");
}