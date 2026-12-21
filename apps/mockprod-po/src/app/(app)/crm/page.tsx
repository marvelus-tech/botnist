import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEMO_ORG_ID } from "@/lib/types";

export default async function CrmPage() {
  const admin = createAdminClient();
  const { data: customers } = await admin
    .from("customers")
    .select("id, name, code, payment_terms")
    .eq("org_id", DEMO_ORG_ID)
    .order("name");

  return (
    <div>
      <h1 className="font-display text-3xl">CRM</h1>
      <p className="mt-1 text-[var(--color-muted)]">
        Customers and buyers updated when POs are approved.
      </p>
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {(customers ?? []).map((c) => (
          <Link
            key={c.id}
            href={`/crm/customers/${c.id}`}
            className="rounded-2xl border border-[var(--color-line)] bg-white p-4 hover:border-[var(--color-success)]"
          >
            <p className="font-medium">{c.name}</p>
            <p className="font-mono-ui text-xs text-[var(--color-muted)]">
              {c.code} · {c.payment_terms}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}