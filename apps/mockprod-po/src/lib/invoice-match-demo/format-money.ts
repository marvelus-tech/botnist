export function formatDeltaCell(deltaUsd: number): string {
  if (deltaUsd === 0) return "-";
  if (deltaUsd > 0) return `+$${deltaUsd.toFixed(2)}`;
  return `-$${Math.abs(deltaUsd).toFixed(2)}`;
}

/** Summary line on pair cards and banners (e.g. "$505 under", "$390 over"). */
export function formatDeltaSummary(deltaUsd: number): string {
  if (deltaUsd === 0) return "matched";
  if (deltaUsd > 0) return `$${deltaUsd.toFixed(2)} over`;
  return `$${Math.abs(deltaUsd).toFixed(2)} under`;
}

export function formatAuditDelta(deltaUsd: number, status: string): string {
  if (status === "unpaired") return "needs pairing";
  if (status === "duplicate") return "-";
  if (status === "matched" && deltaUsd === 0) return "matched";
  return formatDeltaSummary(deltaUsd);
}