import type { ReferenceDestinationCard } from "@/lib/reference-destinations";

const WRITE_STEP_IDS = new Set(["log", "crm", "erp", "folder"]);

/** Sum destination card timings so receipt matches STEP 04–07. */
export function writePlacesMsFromCards(
  cards: ReferenceDestinationCard[],
): number | null {
  let sum = 0;
  let any = false;
  for (const card of cards) {
    if (!WRITE_STEP_IDS.has(card.id)) continue;
    if (card.timingMs != null && card.timingMs > 0) {
      sum += card.timingMs;
      any = true;
    }
  }
  return any ? sum : null;
}