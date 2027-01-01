import { OutboxList } from "@/components/OutboxList";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEMO_ORG_ID } from "@/lib/types";

export default async function OutboxPage() {
  const admin = createAdminClient();
  const { data: emails } = await admin
    .from("emails_outbox")
    .select("*")
    .eq("org_id", DEMO_ORG_ID)
    .order("sent_at", { ascending: false });

  return (
    <div>
      <h1 className="font-display text-3xl">Outbox</h1>
      <p className="mt-1 text-[var(--color-muted)]">
        Demo mode sends every message to your test inbox, never the address on the PO. Open any
        message inline below.
      </p>
      <OutboxList emails={emails ?? []} />
    </div>
  );
}