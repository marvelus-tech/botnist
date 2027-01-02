import type { ReactNode } from "react";

export type StatusTone = "success" | "warn" | "error" | "info" | "neutral" | "replaced";

const TONE_CLASS: Record<StatusTone, string> = {
  success: "ui-pill ui-pill-success",
  warn: "ui-pill ui-pill-warn",
  error: "ui-pill ui-pill-error",
  info: "ui-pill ui-pill-info",
  neutral: "ui-pill ui-pill-neutral",
  replaced: "ui-pill ui-pill-replaced",
};

export function StatusPill({ tone, children }: { tone: StatusTone; children: ReactNode }) {
  return (
    <span className={`${TONE_CLASS[tone]} ui-pill-dot`}>
      {children}
    </span>
  );
}

export function dispositionTone(d: string): StatusTone {
  const x = d.toLowerCase();
  if (x === "kept" || x === "matched") return "success";
  if (x === "reduced" || x === "waiting") return "warn";
  if (x === "replaced") return "replaced";
  if (x === "failed" || x === "overcharge") return "error";
  return "neutral";
}

export function syncTone(status: "ok" | "stale" | "failed"): StatusTone {
  if (status === "ok") return "success";
  if (status === "stale") return "warn";
  return "error";
}