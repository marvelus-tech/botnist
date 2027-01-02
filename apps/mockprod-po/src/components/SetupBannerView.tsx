export function SetupBannerView({
  compact = false,
  title,
  missing,
}: {
  compact?: boolean;
  title: string;
  missing: string[];
}) {
  return (
    <div
      className={`rounded-xl border border-[var(--color-line)] bg-[rgba(150,55,52,0.08)] ${compact ? "px-3 py-2" : "px-4 py-3"}`}
    >
      <p className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-error)]">
        {title}
      </p>
      {!compact ? (
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Add these in the Vercel project <strong>mockprod-po</strong> → Settings →
          Environment Variables (Preview). The login page and shell still load;
          upload and approve need Supabase + xAI (Grok).
        </p>
      ) : null}
      <ul className="mt-2 list-inside list-disc font-mono-ui text-xs text-[var(--color-ink)]">
        {missing.map((m) => (
          <li key={m}>{m}</li>
        ))}
      </ul>
    </div>
  );
}