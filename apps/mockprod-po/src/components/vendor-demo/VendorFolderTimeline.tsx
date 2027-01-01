import { buildOrderTimeline } from "@/lib/vendor-demo/timeline";
import { vendorById } from "@/lib/vendor-demo/vendors";
import type { VendorOrder } from "@/lib/vendor-demo/types";

function formatTs(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function VendorFolderTimeline({ order }: { order: VendorOrder }) {
  const v = vendorById(order.vendorId);
  const events = order.timeline.length ? order.timeline : buildOrderTimeline(order);

  return (
    <section
      data-testid="vendor-folder-timeline"
      className="mt-3 rounded-xl border border-[var(--color-gold)] bg-white p-4 text-sm"
    >
      <p className="font-mono-ui text-[10px] uppercase text-[var(--color-muted)]">Folder path</p>
      <p className="font-mono-ui text-xs">{v.folderPath}</p>
      <ol className="mt-4 space-y-3 border-l-2 border-[var(--color-line)] pl-4">
        {events.map((ev) => (
          <li key={ev.id} className="relative">
            <span className="absolute -left-[1.35rem] top-1 h-2 w-2 rounded-full bg-[var(--color-gold)]" />
            <p className="font-medium">{ev.title}</p>
            <p className="font-mono-ui text-[10px] text-[var(--color-muted)]">{formatTs(ev.at)}</p>
            {ev.detail ? (
              <p className="mt-1 text-xs text-[var(--color-muted)]">{ev.detail}</p>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}