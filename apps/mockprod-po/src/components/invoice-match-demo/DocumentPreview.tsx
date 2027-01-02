"use client";

import { documentPreviewHtml } from "@/lib/invoice-match-demo/documents";
import type { SourceDocument } from "@/lib/invoice-match-demo/types";

export function DocumentPreview({ doc, testId }: { doc: SourceDocument; testId?: string }) {
  const html = documentPreviewHtml(doc);
  return (
    <div
      data-testid={testId}
      className="invoice-doc-scroll max-h-[420px] max-w-full min-w-0 overflow-auto rounded-lg border border-[var(--color-line)] bg-white p-3 text-[11px] leading-snug text-[var(--color-ink)] shadow-sm [&_.doc-preview]:space-y-2 [&_.oakmere-band]:mb-2 [&_.oakmere-band]:border-b [&_.oakmere-band]:border-[var(--color-line)] [&_.oakmere-band]:pb-1 [&_.oakmere-band]:font-mono-ui [&_.oakmere-band]:text-[10px] [&_.oakmere-band]:tracking-wide [&_.ref]:text-[var(--color-muted)] [&_.supplier-head]:mb-2 [&_.supplier-head]:text-[10px] [&_h2]:font-display [&_h2]:text-base [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-[var(--color-line)] [&_td]:px-1.5 [&_td]:py-1 [&_td.num]:text-right [&_th]:border [&_th]:border-[var(--color-line)] [&_th]:bg-[var(--color-surface-soft)] [&_th]:px-1.5 [&_th]:py-1 [&_th]:text-left [&_tfoot_td]:font-medium"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}