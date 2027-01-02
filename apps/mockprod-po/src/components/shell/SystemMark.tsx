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
  return (
    <span className="ui-system-mark" aria-hidden title={name}>
      {letters}
    </span>
  );
}

export function VendorMark({ name }: { name: string }) {
  const letters = name.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase() || "V";
  return (
    <span className="ui-system-mark" aria-hidden>
      {letters}
    </span>
  );
}