/** Fictional operator shown in the header (never the provisioned auth email in UI). */
export const DEMO_OPERATOR_LABEL = "dana.reeves@mockprod.example";

export function demoOperatorDisplayEmail(sessionEmail?: string | null): string {
  if (!sessionEmail) return DEMO_OPERATOR_LABEL;
  return DEMO_OPERATOR_LABEL;
}