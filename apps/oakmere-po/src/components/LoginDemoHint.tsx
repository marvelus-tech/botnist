/** Preview demo credentials (passed from server; not stored in git). */
export function LoginDemoHint({
  email,
  password,
}: {
  email: string;
  password: string;
}) {
  return (
    <div className="mt-4 rounded-lg border border-dashed border-[var(--color-line)] bg-[rgba(37,87,49,0.06)] px-3 py-2 text-sm text-[var(--color-muted)]">
      <p className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-success)]">
        Preview demo account
      </p>
      <p className="mt-1">
        Email{" "}
        <span className="font-mono-ui text-[var(--color-ink)]">{email}</span>
      </p>
      <p className="mt-0.5">
        Password{" "}
        <span className="font-mono-ui text-[var(--color-ink)]">{password}</span>
      </p>
    </div>
  );
}