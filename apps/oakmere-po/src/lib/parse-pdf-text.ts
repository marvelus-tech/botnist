import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

/** Extract plain text from a PDF buffer (server-only). */
export async function parsePdfText(pdfBytes: Buffer): Promise<string> {
  const data = new Uint8Array(pdfBytes);
  const doc = await getDocument({ data, useSystemFonts: true }).promise;
  const chunks: string[] = [];

  for (let pageNum = 1; pageNum <= doc.numPages; pageNum += 1) {
    const page = await doc.getPage(pageNum);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ");
    chunks.push(pageText);
  }

  return chunks.join("\n").trim();
}