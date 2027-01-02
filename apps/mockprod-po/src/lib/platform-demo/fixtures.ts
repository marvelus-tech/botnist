import type {
  ApprovalAuditRow,
  ChecklistItem,
  ConnectedSystem,
  LicenseRow,
  PlatformDemoState,
} from "./types";

export { taskTilesForRole } from "./task-tiles";
export { buildSearchIndex, searchHitMetaLine, searchHitsForRole } from "./search-index";

export function initialSystems(): ConnectedSystem[] {
  return [
    {
      id: "erp",
      name: "Global Shop Solutions",
      role: "Financial record",
      lastSyncLabel: "Jan 7, 2027 · 8:12 AM",
      status: "ok",
      readWrite: "Read: orders, receipts, vouchers. Write: payment batches only after human approval in this workspace.",
      erpWritesNote: "Nothing posts to ERP without a named approver on the audit trail.",
    },
    {
      id: "crm",
      name: "Salesforce CRM (legacy read-only)",
      role: "Customer history during cutover",
      lastSyncLabel: "Jan 6, 2027 · 5:10 PM",
      status: "stale",
      readWrite:
        "Read-only sync while teams move day-to-day customer work into this workspace. New deals start here, not in Salesforce.",
    },
    {
      id: "freight",
      name: "FreightView",
      role: "Carrier quotes",
      lastSyncLabel: "Jan 6, 2027 · 4:40 PM",
      status: "stale",
      readWrite: "Read/write quote requests and booked loads.",
    },
    {
      id: "email",
      name: "Microsoft 365",
      role: "Outbound email",
      lastSyncLabel: "Jan 7, 2027 · 9:05 AM",
      status: "ok",
      readWrite: "Read inbox metadata. Write only approved drafts from Outbox.",
    },
    {
      id: "photos",
      name: "SharePoint · Customer folders",
      role: "QC and claim photos",
      lastSyncLabel: "Jan 5, 2027 · 6:22 PM",
      status: "failed",
      readWrite: "Read/write unit folders under Customers/.",
    },
  ];
}

export const LICENSE_BEFORE: LicenseRow[] = [
  { tool: "Global Shop Solutions ERP", seats: "18 seats", monthlyUsd: 890, disposition: "kept" },
  { tool: "Salesforce CRM", seats: "8 sales + 2 admin", monthlyUsd: 720, disposition: "replaced" },
  { tool: "CompanyCam", seats: "25 field", monthlyUsd: 375, disposition: "replaced" },
  { tool: "ShipStation carrier portal", seats: "3 shipping", monthlyUsd: 165, disposition: "reduced" },
  { tool: "FreightView", seats: "3 logistics", monthlyUsd: 890, disposition: "replaced" },
  { tool: "QuickBooks Online", seats: "4 accounting", monthlyUsd: 320, disposition: "reduced" },
  { tool: "Smartsheet (production schedule)", seats: "15 shop", monthlyUsd: 450, disposition: "replaced" },
  { tool: "Misc. point tools (forms, e-sign)", seats: "varies", monthlyUsd: 420, disposition: "reduced" },
  { tool: "AP automation add-on", seats: "2 accounts", monthlyUsd: 500, disposition: "replaced" },
];

export const LICENSE_AFTER: LicenseRow[] = [
  { tool: "Oakmere workspace (this platform)", seats: "120 staff", monthlyUsd: 2100, disposition: "kept" },
  {
    tool: "Global Shop Solutions ERP",
    seats: "6 seats (finance)",
    monthlyUsd: 300,
    disposition: "reduced",
  },
];

/** Example upfront build — not a licence row; used only in payback math. */
export const CONSOLIDATION_UPFRONT_USD = 28_500;

export function sumLicenseMonthly(rows: LicenseRow[]): number {
  return rows.reduce((s, r) => s + r.monthlyUsd, 0);
}

export function consolidationMath() {
  const before = sumLicenseMonthly(LICENSE_BEFORE);
  const after = sumLicenseMonthly(LICENSE_AFTER);
  const monthlySave = before - after;
  const annualSave = monthlySave * 12;
  const upfrontUsd = CONSOLIDATION_UPFRONT_USD;
  const yearOneNet = annualSave - upfrontUsd;
  const yearTwoNet = annualSave * 2 - upfrontUsd;
  const yearThreeNet = annualSave * 3 - upfrontUsd;
  const paybackMonths =
    monthlySave > 0 ? Math.round(upfrontUsd / monthlySave) : 0;
  return { before, after, monthlySave, annualSave, upfrontUsd, yearOneNet, yearTwoNet, yearThreeNet, paybackMonths };
}

export function initialChecklist(): ChecklistItem[] {
  return [
    { id: "c1", team: "Purchasing", task: "Open customer PO PDF and fix a wrong unit price before approve", checked: true },
    { id: "c2", team: "Purchasing", task: "Draft supplier PO and send follow-up when vendor is quiet", checked: true },
    { id: "c3", team: "Shipping", task: "Compare carrier quotes and book freight after approval", checked: true },
    { id: "c4", team: "Shop floor", task: "Scan job tag then shoot unit QC photos into customer folder", checked: true },
    { id: "c5", team: "QC / claims", task: "Share photo gallery when dent claim email arrives (Jan 21 scenario)", checked: false },
    { id: "c6", team: "Accounts", task: "Match supplier invoice lines to approved quote Rev 2", checked: true },
    { id: "c7", team: "Owner", task: "Review licence consolidation and payback assumptions monthly", checked: false },
  ];
}

export const APPROVAL_AUDIT: ApprovalAuditRow[] = [
  {
    id: "a1",
    sortKey: "2027-01-07T08:04:00",
    whenLabel: "Jan 7, 2027 · 8:04 AM",
    who: "Dana Reeves",
    action: "Approved customer PO for ERP posting",
    record: "Midwest Fabrication MWF-7721",
    workflow: "Customer PO entry",
    recordHref: "/",
  },
  {
    id: "a2",
    sortKey: "2027-01-07T09:22:00",
    whenLabel: "Jan 7, 2027 · 9:22 AM",
    who: "Dana Reeves",
    action: "Approved supplier follow-up email",
    record: "PO-45208 · Fennimore Finishing",
    workflow: "Supplier follow-ups",
    recordHref: "/vendor-follow-ups",
  },
  {
    id: "a3",
    sortKey: "2027-01-07T10:11:00",
    whenLabel: "Jan 7, 2027 · 10:11 AM",
    who: "Alex Mercer",
    action: "Approved carrier quote request send",
    record: "SO-10491 · Granary Hill Markets",
    workflow: "Shipping quotes",
    recordHref: "/shipping-quotes",
  },
  {
    id: "a4",
    sortKey: "2027-01-07T11:36:00",
    whenLabel: "Jan 7, 2027 · 11:36 AM",
    who: "Dana Reeves",
    action: "Approved QC gallery link to customer",
    record: "Job 24-127 unit 1 · Kessler-Dunn",
    workflow: "QC photos",
    recordHref: "/qc-photos",
  },
  {
    id: "a6",
    sortKey: "2027-01-07T13:15:00",
    whenLabel: "Jan 7, 2027 · 1:15 PM",
    who: "Jordan Ellis",
    action: "Accepted freight surcharge on matched lines",
    record: "INV-KF-4419 · PO-5510",
    workflow: "Invoice checks",
    recordHref: "/invoice-match",
  },
  {
    id: "a5",
    sortKey: "2027-01-07T14:48:00",
    whenLabel: "Jan 7, 2027 · 2:48 PM",
    who: "Dana Reeves",
    action: "Approved correction email to supplier",
    record: "INV-TP-7712 · PO-2219 Tessaro",
    workflow: "Invoice checks",
    recordHref: "/invoice-match",
  },
];

export function sortedApprovalAudit(): ApprovalAuditRow[] {
  return [...APPROVAL_AUDIT].sort((a, b) => a.sortKey.localeCompare(b.sortKey));
}

export function buildInitialPlatformState(): PlatformDemoState {
  return {
    view: "home",
    roleId: "dana_purchasing",
    searchQuery: "",
    permissionDeniedFlash: null,
    invoiceAccessDenied: false,
    approvalFilter: "all",
    systems: initialSystems(),
    checklist: initialChecklist(),
    companyLabel: "Oakmere Industrial",
  };
}