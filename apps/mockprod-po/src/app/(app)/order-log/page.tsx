import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEMO_ORG_ID } from "@/lib/types";

export default async function OrderLogPage() {
  const admin = createAdminClient();
  const { data: rows } = await admin
    .from("order_log_entries")
    .select("id, logged_at, row_json, purchase_order_id")
    .eq("org_id", DEMO_ORG_ID)
    .order("logged_at", { ascending: false });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl">Order log</h1>
          <p className="mt-1 text-[var(--color-muted)]">
            Spreadsheet-style history of filed POs.
          </p>
        </div>
        <a
          href="/api/order-log/export"
          className="rounded-lg border border-[var(--color-ink)] px-4 py-2 text-sm"
        >
          Export Excel
        </a>
      </div>
      <div className="mt-8 overflow-x-auto rounded-2xl border border-[var(--color-line)] bg-white">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--color-line)] text-left font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
              <th className="px-4 py-3">Logged</th>
              <th className="px-4 py-3">PO</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Total</th>
            </tr>
          </thead>
          <tbody>
            {(rows ?? []).map((r, i) => {
              const json = r.row_json as Record<string, unknown>;
              return (
                <tr
                  key={r.id}
                  className={i % 2 ? "bg-black/[0.02]" : ""}
                >
                  <td className="px-4 py-3 font-mono-ui text-xs">
                    {new Date(r.logged_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/orders/${r.purchase_order_id}`}
                      className="font-mono-ui hover:underline"
                    >
                      {String(json.po_number ?? "—")}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{String(json.customer ?? "—")}</td>
                  <td className="px-4 py-3 font-mono-ui">
                    {json.total != null ? `$${json.total}` : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}