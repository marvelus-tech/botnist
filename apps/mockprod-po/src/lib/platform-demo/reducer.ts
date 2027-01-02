import { personaById } from "./personas";
import { searchHitsForRole } from "./search-index";
import type { PlatformDemoState, PlatformRoleId, PlatformView } from "./types";

export function setView(state: PlatformDemoState, view: PlatformView): PlatformDemoState {
  let next: PlatformDemoState = { ...state, view, permissionDeniedFlash: null, invoiceAccessDenied: false };
  const p = personaById(state.roleId);
  if (view === "consolidation" && !p.canSeeConsolidation) {
    next = {
      ...next,
      view: state.view,
      permissionDeniedFlash: "Pricing and licence totals are limited to Purchasing, Operations, and Owner roles.",
    };
  }
  if (view === "approvals" && !p.canApprove) {
    next = {
      ...next,
      view: state.view,
      permissionDeniedFlash:
        "Approvals queue is not available for shop floor preview. Switch to Purchasing, Operations, or Accounts.",
    };
  }
  return next;
}

export function setRole(state: PlatformDemoState, roleId: PlatformRoleId): PlatformDemoState {
  return {
    ...state,
    roleId,
    permissionDeniedFlash: null,
    invoiceAccessDenied: false,
    view: "home",
  };
}

export function setSearchQuery(state: PlatformDemoState, searchQuery: string): PlatformDemoState {
  const p = personaById(state.roleId);
  const hits = searchHitsForRole(searchQuery, state.roleId);
  const wantedInvoice =
    /invoice|inv-|inv |freight surcharge|overcharge/i.test(searchQuery) ||
    searchQuery.toLowerCase().includes("kd-4419");
  if (!p.canSeePricing && wantedInvoice && hits.length === 0) {
    return {
      ...state,
      searchQuery,
      view: "search",
      invoiceAccessDenied: true,
      permissionDeniedFlash: null,
    };
  }
  return { ...state, searchQuery, view: "search", invoiceAccessDenied: false, permissionDeniedFlash: null };
}

export function tryOpenConsolidation(state: PlatformDemoState): PlatformDemoState {
  return setView(state, "consolidation");
}

export function tryOpenApprovals(state: PlatformDemoState): PlatformDemoState {
  return setView(state, "approvals");
}

export function setApprovalFilter(state: PlatformDemoState, approvalFilter: string): PlatformDemoState {
  return { ...state, approvalFilter };
}

export function retrySystemSync(state: PlatformDemoState, systemId: string): PlatformDemoState {
  return {
    ...state,
    systems: state.systems.map((s) =>
      s.id === systemId
        ? {
            ...s,
            status: "ok" as const,
            lastSyncLabel: "Jan 7, 2027 · 3:02 PM · retried",
          }
        : s,
    ),
  };
}

export function toggleChecklist(state: PlatformDemoState, itemId: string): PlatformDemoState {
  return {
    ...state,
    checklist: state.checklist.map((c) => (c.id === itemId ? { ...c, checked: !c.checked } : c)),
  };
}