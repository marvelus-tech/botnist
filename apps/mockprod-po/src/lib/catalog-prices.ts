/** Matches seeded MockProd price list formulas in supabase/seed.sql. */
export function listPrice(partNumber: string): number | null {
  const upper = partNumber.toUpperCase();
  const cart = upper.match(/^OC-CART-(\d+)$/);
  if (cart) return 450 + Number(cart[1]) * 12.5;
  const shelf = upper.match(/^OC-SHELF-(\d+)$/);
  if (shelf) return 280 + Number(shelf[1]) * 8;
  const bench = upper.match(/^OC-BENCH-(\d+)$/);
  if (bench) return 620 + Number(bench[1]) * 15;
  return null;
}

export function rollupTotals(
  lines: { quantity: number; unit_price: number; line_total: number }[],
  freight = 0,
  taxRate = 0.07,
) {
  const subtotal = lines.reduce((s, l) => s + l.line_total, 0);
  const tax = Math.round(subtotal * taxRate * 100) / 100;
  const total = subtotal + tax + freight;
  return { subtotal, tax, freight, total };
}