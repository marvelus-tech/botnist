/** Compact demo page header (eyebrow + title + optional description). */
export function DemoPageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <header className="min-w-0 space-y-1.5">
      {eyebrow ? <p className="ui-eyebrow">{eyebrow}</p> : null}
      <h1 className="ui-page-title">{title}</h1>
      {description ? <p className="max-w-2xl text-sm text-[var(--color-muted)]">{description}</p> : null}
    </header>
  );
}