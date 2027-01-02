import type { PlatformPersona, PlatformRoleId } from "./types";

export const PERSONAS: PlatformPersona[] = [
  {
    id: "dana_purchasing",
    label: "Dana Reeves · Purchasing",
    firstName: "Dana",
    title: "Purchasing",
    canApprove: true,
    canSeePricing: true,
    canSeeConsolidation: true,
  },
  {
    id: "alex_shop",
    label: "Alex Mercer · Shop floor lead",
    firstName: "Alex",
    title: "Production",
    canApprove: false,
    canSeePricing: false,
    canSeeConsolidation: false,
  },
  {
    id: "jordan_accounts",
    label: "Jordan Ellis · Accounts payable",
    firstName: "Jordan",
    title: "Accounts payable",
    canApprove: true,
    canSeePricing: true,
    canSeeConsolidation: false,
  },
  {
    id: "morgan_owner",
    label: "Morgan Hale · Owner",
    firstName: "Morgan",
    title: "Owner",
    canApprove: true,
    canSeePricing: true,
    canSeeConsolidation: true,
  },
];

export function personaById(id: PlatformRoleId): PlatformPersona {
  return PERSONAS.find((p) => p.id === id) ?? PERSONAS[0]!;
}