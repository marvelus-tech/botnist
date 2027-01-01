/** Fictional customer taglines on clean-PDF letterhead (one per demo customer). */
const TAGLINES: Record<string, string> = {
  "Midwest Fabrication LLC": "Industrial storage & material handling",
  "Harbor Logistics Inc": "Port logistics & warehouse distribution",
  "Test Company B": "Municipal facilities & public works",
  "Cascade Retail Group": "Regional retail & store replenishment",
  "Northgrid Supply": "Grid infrastructure & field supply",
  "Ridge Cast Industries": "Iron castings & precision machining",
  "Nova Distributors": "Industrial MRO & wholesale supply",
};

export function customerLetterheadTagline(customerName: string): string {
  const key = customerName?.trim();
  if (key && TAGLINES[key]) return TAGLINES[key];
  return "Official purchase order";
}