import type { ExtractedPo } from "@/lib/types";

export function GoesToChips({ form, knownCustomer }: { form: ExtractedPo; knownCustomer: boolean }) {
  const lineCount = form.lines.length;
  return (
    <div className="flex flex-wrap gap-2 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] p-3">
      <span className="font-mono-ui text-[10px] uppercase tracking-wide text-[var(--color-muted)]">
        Goes to
      </span>
      <Chip label="Spreadsheet" detail="1 row" />
      <Chip
        label="CRM"
        detail={knownCustomer ? "Update contact" : "New customer"}
      />
      <Chip label="ERP" detail={`Sales order · ${lineCount} lines`} />
      <Chip label="Folder" detail="2 files" />
    </div>
  );
}

function Chip({ label, detail }: { label: string; detail: string }) {
  return (
    <span className="rounded-lg border border-[var(--color-line)] bg-white px-3 py-1.5 text-xs">
      <span className="font-medium">{label}</span>
      <span className="ml-2 text-[var(--color-muted)]">{detail}</span>
    </span>
  );
}

export function FieldDestTags({ targets }: { targets: ("SHEET" | "FOLDER" | "CRM" | "ERP")[] }) {
  return (
    <p className="mt-1 flex flex-wrap gap-1">
      {targets.map((t) => (
        <span
          key={t}
          className="rounded bg-black/[0.05] px-1.5 py-0.5 font-mono-ui text-[10px] text-[var(--color-muted)]"
        >
          {t}
        </span>
      ))}
    </p>
  );
}