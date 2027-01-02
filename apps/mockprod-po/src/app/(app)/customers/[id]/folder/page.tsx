import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEMO_ORG_ID } from "@/lib/types";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ id: string }> };

export default async function CustomerFolderPage({ params }: Props) {
  const { id } = await params;
  const admin = createAdminClient();
  const { data: customer } = await admin
    .from("customers")
    .select("name")
    .eq("id", id)
    .eq("org_id", DEMO_ORG_ID)
    .single();

  if (!customer) notFound();

  const { data: pos } = await admin
    .from("purchase_orders")
    .select("id, po_number, folder_storage_path, completed_at")
    .eq("customer_id", id)
    .eq("org_id", DEMO_ORG_ID)
    .not("folder_storage_path", "is", null)
    .order("completed_at", { ascending: false });

  return (
    <div className="space-y-6">
      <Link
        href={`/crm/customers/${id}`}
        className="text-sm text-[var(--color-muted)] hover:underline"
      >
        ← {customer.name}
      </Link>
      <h1 className="font-display text-3xl">Customer folder</h1>
      <p className="text-[var(--color-muted)]">
        Stored PDFs and approved field snapshots per order.
      </p>
      <ul className="space-y-3">
        {(pos ?? []).map((po) => (
          <li
            key={po.id}
            className="rounded-2xl border border-[var(--color-line)] bg-white p-4"
          >
            <p className="font-mono-ui">{po.po_number}</p>
            <p className="text-xs text-[var(--color-muted)]">
              {po.folder_storage_path}
            </p>
            <Link
              href={`/orders/${po.id}`}
              className="mt-2 inline-block text-sm underline"
            >
              Open PO
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}