import { PoUpload } from "@/components/PoUpload";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEMO_ORG_ID } from "@/lib/types";
import Link from "next/link";

export default async function HomePage() {
  const admin = createAdminClient();
  const { data: recent } = await admin
    .from("purchase_orders")
    .select("id, po_number, status, uploaded_at")
    .eq("org_id", DEMO_ORG_ID)
    .order("uploaded_at", { ascending: false })
    .limit(5);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl">Pipeline</h1>
        <p className="mt-1 text-[var(--color-muted)]">
          Upload a customer PO to start the MockProd workflow.
        </p>
      </div>
      <PoUpload />
      {recent && recent.length > 0 ? (
        <section className="rounded-2xl border border-[var(--color-line)] bg-white p-5">
          <h2 className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
            Recent orders
          </h2>
          <ul className="mt-3 divide-y divide-[var(--color-line)]">
            {recent.map((r) => (
              <li key={r.id} className="flex items-center justify-between py-2 text-sm">
                <Link href={`/orders/${r.id}`} className="font-mono-ui hover:underline">
                  {r.po_number ?? r.id.slice(0, 8)}
                </Link>
                <span className="text-[var(--color-muted)]">{r.status}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}