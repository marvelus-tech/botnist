import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEMO_ORG_ID, type PoStatus } from "@/lib/types";

const columns: { status: PoStatus; title: string }[] = [
  { status: "reading", title: "Reading" },
  { status: "needs_review", title: "Needs review" },
  { status: "writing", title: "Approved" },
  { status: "done", title: "Done" },
];

export default async function QueuePage() {
  const admin = createAdminClient();
  const { data: orders } = await admin
    .from("purchase_orders")
    .select("id, po_number, status, customer_id, uploaded_at, customers(name)")
    .eq("org_id", DEMO_ORG_ID)
    .order("uploaded_at", { ascending: false });

  const grouped = Object.fromEntries(
    columns.map((c) => [c.status, [] as typeof orders]),
  ) as Record<string, NonNullable<typeof orders>>;

  for (const o of orders ?? []) {
    let key: string =
      o.status === "approving" || o.status === "writing"
        ? "writing"
        : o.status;
    if (o.status === "failed") key = "needs_review";
    if (grouped[key]) grouped[key].push(o);
  }

  return (
    <div>
      <h1 className="font-display text-3xl">Queue</h1>
      <p className="mt-1 text-[var(--color-muted)]">
        Kanban view of purchase orders in flight.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {columns.map((col) => {
          const cards = grouped[col.status] ?? [];
          return (
            <div key={col.status} className="rounded-2xl border border-[var(--color-line)] bg-black/[0.02] p-3">
              <h2 className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
                {col.title}{" "}
                <span className="text-[var(--color-ink)]">({cards.length})</span>
              </h2>
              <div className="mt-3 space-y-2">
                {cards.length === 0 ? (
                  <p className="text-sm text-[var(--color-muted)]">
                    No purchase orders in this column yet
                  </p>
                ) : (
                  cards.map((card) => (
                    <Link
                      key={card.id}
                      href={
                        card.status === "needs_review" || card.status === "failed"
                          ? `/orders/${card.id}/review`
                          : `/orders/${card.id}`
                      }
                      className="block rounded-xl border border-[var(--color-line)] bg-white p-3 text-sm hover:border-[var(--color-success)]"
                    >
                      <p className="font-mono-ui">
                        {card.po_number ?? card.id.slice(0, 8)}
                      </p>
                      <p className="text-[var(--color-muted)]">
                        {(card.customers as { name?: string } | null)?.name ??
                          "Customer TBD"}
                      </p>
                    </Link>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}