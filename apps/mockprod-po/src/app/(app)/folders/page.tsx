import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEMO_ORG_ID } from "@/lib/types";

export default async function CustomerFoldersPage() {
  const admin = createAdminClient();
  const { data: customers } = await admin
    .from("customers")
    .select("id, name")
    .eq("org_id", DEMO_ORG_ID)
    .order("name")
    .limit(20);

  return (
    <div>
      <h1 className="font-display text-3xl">Customer folders</h1>
      <p className="mt-1 text-[var(--color-muted)]">
        Approved PO PDFs and packing files land in each customer folder.
      </p>
      <ul className="mt-8 space-y-2">
        {(customers ?? []).map((c) => (
          <li key={c.id}>
            <Link href={`/customers/${c.id}/folder`} className="underline">
              {c.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}