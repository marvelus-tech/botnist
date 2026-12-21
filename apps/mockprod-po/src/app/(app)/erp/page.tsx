import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEMO_ORG_ID } from "@/lib/types";

export default async function ErpPage() {
  const admin = createAdminClient();
  const { data: orders } = await admin
    .from("sales_orders")
    .select("id, order_number, total, status, created_at, customers(name)")
    .eq("org_id", DEMO_ORG_ID)
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="font-display text-3xl">ERP</h1>
      <p className="mt-1 text-[var(--color-muted)]">
        Demo sales orders created from approved purchase orders.
      </p>
      <div className="mt-8 overflow-x-auto rounded-2xl border border-[var(--color-line)] bg-white">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--color-line)] text-left font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {(orders ?? []).map((o, i) => (
              <tr key={o.id} className={i % 2 ? "bg-black/[0.02]" : ""}>
                <td className="px-4 py-3">
                  <Link
                    href={`/erp/orders/${o.id}`}
                    className="font-mono-ui hover:underline"
                  >
                    {o.order_number}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  {(o.customers as { name?: string } | null)?.name ?? "—"}
                </td>
                <td className="px-4 py-3 font-mono-ui">${o.total}</td>
                <td className="px-4 py-3">{o.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}