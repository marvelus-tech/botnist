const EMAIL_BY_SUPPLIER: Record<string, string> = {
  "Tessaro Precision Machining": "ap@tessaro-precision.example",
  "Greer & Lowe Fulfillment": "ap@greer-lowe-fulfillment.example",
  "Midland Steel Supply": "ap@midland-steel-supply.example",
  "Kessler-Dunn Industrial Supply": "ap@kessler-dunn.example",
  "Redwick Electronics Assembly": "ap@redwick-electronics.example",
  "Copperline Collision Centers": "ap@copperline-collision.example",
  "Calder Point Technical College": "ap@calder-point.example",
  "Prairie Belt Fasteners": "ap@prairie-belt.example",
  "Fort Wayne Fluid Power": "ap@fw-fluid-power.example",
  "Lakeside Pallet & Crate": "ap@lakeside-pallet.example",
};

export function supplierApEmail(supplierName: string): string {
  return (
    EMAIL_BY_SUPPLIER[supplierName] ??
    `ap@${supplierName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "")}.example`
  );
}