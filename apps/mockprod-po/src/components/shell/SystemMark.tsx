/** Coloured initial mark for linked systems (fictional styling, not trademarks). */
const PALETTE: Record<string, string> = {
  erp: "bg-[#1e4d8c] text-white",
  crm: "bg-[#00a1e0] text-white",
  freight: "bg-[#5b4fc7] text-white",
  email: "bg-[#d83b01] text-white",
  photos: "bg-[#038387] text-white",
  default: "bg-[var(--color-ink)] text-white",
};

const LABELS: Record<string, string> = {
  erp: "GS",
  crm: "SF",
  freight: "FV",
  email: "M3",
  photos: "SP",
};

export function SystemMark({ id, name }: { id: string; name: string }) {
  const letters =
    LABELS[id] ??
    name
      .split(/[\s·]+/)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  const cls = PALETTE[id] ?? PALETTE.default;
  return (
    <span
      className={`ui-system-mark ${cls}`}
      aria-hidden
      title={name}
    >
      {letters}
    </span>
  );
}

export function VendorMark({ name }: { name: string }) {
  const letters = name.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase() || "V";
  const hue = name.length * 37;
  return (
    <span
      className="ui-system-mark text-white"
      style={{ backgroundColor: `hsl(${hue % 360} 52% 42%)` }}
      aria-hidden
    >
      {letters}
    </span>
  );
}