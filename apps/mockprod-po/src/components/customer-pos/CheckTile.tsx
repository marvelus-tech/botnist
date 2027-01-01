export function CheckTile({
  done,
  failed,
}: {
  done?: boolean;
  failed?: boolean;
}) {
  const base =
    "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono-ui text-base font-semibold shadow-sm";
  const cls = failed
    ? `${base} border border-amber-700/40 bg-amber-500 text-white`
    : done
      ? `${base} border border-[#386448]/35 bg-[#c5e6ce] text-[#1e4a2e]`
      : `${base} border border-black/10 bg-black/[0.06] text-[var(--color-muted)]`;
  return (
    <span className={cls} aria-hidden>
      {failed ? "!" : done ? "✓" : ""}
    </span>
  );
}