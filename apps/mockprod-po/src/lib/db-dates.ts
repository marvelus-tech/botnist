/** Postgres DATE columns reject ""; use null for cleared ship dates. */
export function dateColumnValue(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}