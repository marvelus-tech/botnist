export type PlatformRoleId =
  | "dana_purchasing"
  | "alex_operations"
  | "luis_shop"
  | "jordan_accounts"
  | "morgan_owner";

export type PlatformView =
  | "home"
  | "search"
  | "systems"
  | "consolidation"
  | "checklist"
  | "approvals";

export interface PlatformPersona {
  id: PlatformRoleId;
  label: string;
  firstName: string;
  title: string;
  canApprove: boolean;
  canSeePricing: boolean;
  canSeeConsolidation: boolean;
}

export interface TaskHighlight {
  label: string;
  href: string;
}

export interface TaskTile {
  id: string;
  label: string;
  highlights: TaskHighlight[];
  roles: PlatformRoleId[];
}

export interface SearchHit {
  id: string;
  kind: "customer" | "order" | "job" | "po" | "invoice" | "photo" | "claim";
  title: string;
  subtitle: string;
  href: string;
  queryTokens: string[];
  roles?: PlatformRoleId[];
}

export type SyncStatus = "ok" | "stale" | "failed";

export interface ConnectedSystem {
  id: string;
  name: string;
  role: string;
  lastSyncLabel: string;
  status: SyncStatus;
  readWrite: string;
  erpWritesNote?: string;
}

export interface LicenseRow {
  tool: string;
  seats: string;
  monthlyUsd: number;
  disposition: "kept" | "replaced" | "reduced";
}

export interface ChecklistItem {
  id: string;
  team: string;
  task: string;
  checked: boolean;
}

export interface ApprovalAuditRow {
  id: string;
  sortKey: string;
  whenLabel: string;
  who: string;
  action: string;
  record: string;
  workflow: string;
  recordHref: string;
}

export interface PlatformDemoState {
  view: PlatformView;
  roleId: PlatformRoleId;
  searchQuery: string;
  permissionDeniedFlash: string | null;
  invoiceAccessDenied: boolean;
  approvalFilter: string;
  systems: ConnectedSystem[];
  checklist: ChecklistItem[];
  companyLabel: string;
}