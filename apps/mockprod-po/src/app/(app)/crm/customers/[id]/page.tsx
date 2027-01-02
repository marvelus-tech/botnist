import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEMO_ORG_ID } from "@/lib/types";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ id: string }> };

export default async function CrmCustomerPage({ params }: Props) {
  const { id } = await params;
  const admin = createAdminClient();
  const { data: customer } = await admin
    .from("customers")
    .select("*")
    .eq("id", id)
    .eq("org_id", DEMO_ORG_ID)
    .single();

  if (!customer) notFound();

  const { data: contacts } = await admin
    .from("contacts")
    .select("*")
    .eq("customer_id", id);

  return (
    <div className="space-y-6">
      <Link href="/crm" className="text-sm text-[var(--color-muted)] hover:underline">
        ← CRM
      </Link>
      <h1 className="font-display text-3xl">{customer.name}</h1>
      <p className="font-mono-ui text-sm text-[var(--color-muted)]">
        Code {customer.code}
      </p>
      <Link
        href={`/customers/${id}/folder`}
        className="inline-block text-sm text-[var(--color-success)] underline"
      >
        Customer folder
      </Link>
      <section className="rounded-2xl border border-[var(--color-line)] bg-white p-4">
        <h2 className="font-mono-ui text-xs uppercase text-[var(--color-muted)]">
          Contacts
        </h2>
        <ul className="mt-3 space-y-2 text-sm">
          {(contacts ?? []).map((c) => (
            <li key={c.id}>
              {c.name}{" "}
              <span className="font-mono-ui text-xs text-[var(--color-muted)]">
                {c.email}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}