export function OperatorAvatar({ label }: { label: string }) {
  return (
    <span
      className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--color-line)] bg-white font-mono-ui text-xs text-[var(--color-ink)]"
      aria-hidden
    >
      {label}
    </span>
  );
}