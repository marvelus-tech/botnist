"use client";

import type { ValidationChip } from "@/lib/types";

export function ReviewQueueBanner({
  chips,
  customerName,
  shipZip,
  requestedShipDate,
  onShipDate,
  onShipZip,
}: {
  chips: ValidationChip[];
  customerName: string;
  shipZip: string;
  requestedShipDate: string;
  onShipDate: (isoDate: string) => void;
  onShipZip: (zip: string) => void;
}) {
  const byId = new Map(chips.map((c) => [c.id, c]));
  const shipDate = byId.get("SHIP_DATE");
  const shipTo = byId.get("SHIP_TO");
  const customer = byId.get("CUSTOMER");

  const issues: {
    key: string;
    title: string;
    fix: string;
    tone: "fail" | "warn";
    action?: React.ReactNode;
  }[] = [];

  if (shipDate?.status === "fail") {
    issues.push({
      key: "ship-date",
      title: "Requested ship date missing",
      fix: "Add a ship date so ERP can schedule fulfillment.",
      tone: "fail",
      action: (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <input
            type="date"
            data-testid="review-queue-ship-date"
            className="field-input"
            value={requestedShipDate?.slice(0, 10) ?? ""}
            onChange={(e) => onShipDate(e.target.value)}
          />
          <button
            type="button"
            className="text-sm underline"
            onClick={() => onShipDate("2026-12-20")}
          >
            Use Dec 20, 2026
          </button>
        </div>
      ),
    });
  }

  if (shipTo?.status === "fail") {
    issues.push({
      key: "ship-to",
      title: "Ship-to address incomplete",
      fix: shipTo.detail ?? "Add a ZIP code to the ship-to address.",
      tone: "fail",
      action: (
        <div className="mt-2">
          <label className="font-mono-ui text-[10px] uppercase text-[var(--color-muted)]">
            ZIP code
          </label>
          <input
            data-testid="review-queue-ship-zip"
            className="field-input mt-1 w-32"
            placeholder="97201"
            value={shipZip}
            onChange={(e) =>
              onShipZip(e.target.value.replace(/\D/g, "").slice(0, 5))
            }
          />
        </div>
      ),
    });
  }

  if (customer?.status === "warn") {
    issues.push({
      key: "customer",
      title: "New customer",
      fix: `"${customerName}" is not in CRM yet. Approve will create the account and ship-to.`,
      tone: "warn",
    });
  }

  if (!issues.length) return null;

  return (
    <div
      data-testid="review-queue-banner"
      className="rounded-xl border border-[var(--color-gold)] bg-[var(--color-gold-soft)] px-4 py-3 text-sm"
    >
      <p className="font-medium text-[var(--color-ink)]">
        Held for review — resolve each item
      </p>
      <ul className="mt-3 space-y-4">
        {issues.map((item) => (
          <li key={item.key}>
            <p
              className={`font-medium ${
                item.tone === "fail"
                  ? "text-[var(--color-error)]"
                  : "text-[var(--color-ink)]"
              }`}
            >
              {item.title}
            </p>
            <p className="mt-0.5 text-[var(--color-muted)]">{item.fix}</p>
            {item.action}
          </li>
        ))}
      </ul>
    </div>
  );
}