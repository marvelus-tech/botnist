import { extractText } from "unpdf";

/** Extract plain text from a PDF buffer (server-only, serverless-safe). */
export async function parsePdfText(pdfBytes: Buffer): Promise<string> {
  const data = new Uint8Array(pdfBytes);
  const { text } = await extractText(data, { mergePages: true });
  if (Array.isArray(text)) return text.join("\n").trim();
  return String(text ?? "").trim();
}