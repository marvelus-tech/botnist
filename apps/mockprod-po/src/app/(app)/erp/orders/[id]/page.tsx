import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEMO_ORG_ID } from "@/lib/types";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ id: string }> };

export default async function ErpOrderPage({ params }: Props) {
  const { id } = await params;
  const admin = createAdminClient();
  const { data: order } = await admin
    .from("sales_orders")
    .select("*, customers(name), sales_order_lines(*)")
    .eq("id", id)
    .eq("org_id", DEMO_ORG_ID)
    .single();

  if (!order) notFound();

  const lines = order.sales_order_lines as {
    part_number: string;
    quantity: number;
    unit_price: number;
    line_total: number;
  }[];

  return (
    <div className="space-y-6">
      <Link href="/erp" className="text-sm text-[var(--color-muted)] hover:underline">
        ← ERP
      </Link>
      <h1 className="font-display text-3xl">{order.order_number}</h1>
      <p className="font-mono-ui text-sm text-[var(--color-muted)]">
        {(order.customers as { name?: string })?.name} · ${order.total}
      </p>
      <div className="rounded-2xl border border-[var(--color-line)] bg-white p-4">
        <h2 className="font-mono-ui text-xs uppercase text-[var(--color-muted)]">
          Lines
        </h2>
        <ul className="mt-3 space-y-2 text-sm">
          {(lines ?? []).map((l, i) => (
            <li key={i} className="flex justify-between font-mono-ui">
              <span>
                {l.part_number} × {l.quantity}
              </span>
              <span>${l.line_total}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}