export function CheckTile({
  done,
  failed,
}: {
  done?: boolean;
  failed?: boolean;
}) {
  const bg = failed
    ? "bg-[var(--color-error-soft)] text-[var(--color-error)]"
    : done
      ? "bg-[var(--color-success-soft)] text-[var(--color-success)]"
      : "bg-black/[0.06] text-[var(--color-muted)]";
  return (
    <span
      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-mono-ui text-sm ${bg}`}
      aria-hidden
    >
      {failed ? "!" : done ? "✓" : ""}
    </span>
  );
}