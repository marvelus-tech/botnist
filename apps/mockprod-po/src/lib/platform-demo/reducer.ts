import { personaById } from "./personas";
import type { PlatformDemoState, PlatformRoleId, PlatformView } from "./types";

export function setView(state: PlatformDemoState, view: PlatformView): PlatformDemoState {
  return { ...state, view, permissionDeniedFlash: null };
}

export function setRole(state: PlatformDemoState, roleId: PlatformRoleId): PlatformDemoState {
  return { ...state, roleId, permissionDeniedFlash: null };
}

export function setSearchQuery(state: PlatformDemoState, searchQuery: string): PlatformDemoState {
  return { ...state, searchQuery, view: "search" };
}

export function tryOpenConsolidation(state: PlatformDemoState): PlatformDemoState {
  const p = personaById(state.roleId);
  if (!p.canSeeConsolidation) {
    return {
      ...state,
      permissionDeniedFlash: "Pricing and licence totals are limited to Purchasing and Owner roles.",
    };
  }
  return { ...state, view: "consolidation", permissionDeniedFlash: null };
}

export function tryOpenApprovals(state: PlatformDemoState): PlatformDemoState {
  const p = personaById(state.roleId);
  if (!p.canApprove) {
    return {
      ...state,
      permissionDeniedFlash: "Approvals queue is not available for shop floor preview. Switch to Purchasing or Accounts.",
    };
  }
  return { ...state, view: "approvals", permissionDeniedFlash: null };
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