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
        Demo mode sends every message to your test inbox, never the address on the PO.
      </p>
      <div className="mt-8 space-y-4">
        {(emails ?? []).map((e) => (
          <article
            key={e.id}
            className="rounded-2xl border border-[var(--color-line)] bg-white p-5"
          >
            <p className="font-mono-ui text-xs text-[var(--color-muted)]">
              Intended: {e.to_address} → demo: {e.demo_redirected_to}
            </p>
            <h2 className="mt-1 font-medium">{e.subject}</h2>
            <pre className="mt-3 whitespace-pre-wrap font-mono-ui text-xs text-[var(--color-muted)]">
              {e.body}
            </pre>
          </article>
        ))}
      </div>
    </div>
  );
}