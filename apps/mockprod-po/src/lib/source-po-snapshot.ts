import { recalculatePoTotals } from "@/lib/po-totals";
import type { ExtractedPo, PoLine } from "@/lib/types";

/** Immutable “as printed” PO for the source panel; never follows operator edits. */
export function frozenSourcePo(extracted: ExtractedPo): ExtractedPo {
  const lines = extracted.lines.map((line) => sourceLineAsPrinted(line));
  return recalculatePoTotals({ ...extracted, lines });
}

function sourceLineAsPrinted(line: PoLine): PoLine {
  const unit = line.source_unit_price ?? line.unit_price;
  const line_total = Math.round(line.quantity * unit * 100) / 100;
  return {
    ...line,
    part_number: line.source_part_number ?? line.part_number,
    unit_price: unit,
    line_total,
  };
}