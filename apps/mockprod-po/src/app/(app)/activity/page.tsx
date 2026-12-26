import { createAdminClient } from "@/lib/supabase/admin";
import { DEMO_ORG_ID } from "@/lib/types";

export default async function ActivityPage() {
  const admin = createAdminClient();
  const { data: rows } = await admin
    .from("activity_log")
    .select("action, entity_type, entity_id, meta_json, created_at")
    .eq("org_id", DEMO_ORG_ID)
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div>
      <h1 className="font-display text-3xl">Activity</h1>
      <p className="mt-1 text-[var(--color-muted)]">
        Audit trail: uploads, extraction, approval, and writes.
      </p>
      <div className="mt-8 overflow-x-auto rounded-2xl border border-[var(--color-line)] bg-white">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--color-line)] text-left font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Entity</th>
            </tr>
          </thead>
          <tbody>
            {(rows ?? []).map((r, i) => (
              <tr key={i} className={i % 2 ? "bg-black/[0.02]" : ""}>
                <td className="px-4 py-3 font-mono-ui text-xs">
                  {new Date(r.created_at).toLocaleString()}
                </td>
                <td className="px-4 py-3">{r.action}</td>
                <td className="px-4 py-3 font-mono-ui text-xs">
                  {r.entity_type ?? "—"} {r.entity_id?.slice(0, 8) ?? ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}