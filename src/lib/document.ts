// Reads the words out of a document in the browser. Nothing is uploaded here.
export const DOCUMENTS = ".pdf,.docx,.txt,.md";
const MOST = 4000; // letters kept, enough for an idea and small enough to save
const tidy = (text: string) => text.replace(/\r/g, "").replace(/[ \t\u00a0]+/g, " ").replace(/ ?\n ?/g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, MOST);

async function readPdf(file: File) {
  const pdf = await import("pdfjs-dist/legacy/build/pdf.min.mjs");
  pdf.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
  const task = pdf.getDocument({ data: await file.arrayBuffer() });
  try {
    const doc = await task.promise;
    let text = "";
    for (let n = 1; n <= doc.numPages && text.length < MOST; n++) {
      const { items } = await (await doc.getPage(n)).getTextContent();
      text += items.map(i => ("str" in i ? i.str + (i.hasEOL ? "\n" : "") : "")).join("") + "\n";
    }
    return text;
  } finally { await task.destroy(); }
}

// A Word file is a zip. The words are in one part of it, word/document.xml.
async function readWord(file: File) {
  const bytes = await file.arrayBuffer(), view = new DataView(bytes), names = new TextDecoder();
  let end = bytes.byteLength - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error("not a zip");
  let at = view.getUint32(end + 16, true);
  for (let left = view.getUint16(end + 10, true); left > 0; left--) {
    const nameSize = view.getUint16(at + 28, true);
    if (names.decode(new Uint8Array(bytes, at + 46, nameSize)) === "word/document.xml") {
      const start = view.getUint32(at + 42, true), packed = view.getUint16(at + 10, true) === 8;
      const from = start + 30 + view.getUint16(start + 26, true) + view.getUint16(start + 28, true);
      const part = new Blob([bytes.slice(from, from + view.getUint32(at + 20, true))]).stream();
      const xml = await new Response(packed ? part.pipeThrough(new DecompressionStream("deflate-raw")) : part).text();
      const paragraphs = new DOMParser().parseFromString(xml, "application/xml").getElementsByTagName("w:p");
      return [...paragraphs].map(p => [...p.getElementsByTagName("w:t")].map(t => t.textContent).join("")).join("\n");
    }
    at += 46 + nameSize + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
  }
  throw new Error("no text part");
}

export async function readDocument(file: File): Promise<{ text: string } | { error: string }> {
  const kind = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!DOCUMENTS.split(",").includes(`.${kind}`)) return { error: "Choose a PDF, Word (.docx) or text file." };
  if (file.size > 10_000_000) return { error: "That file is over 10 MB. Choose a smaller one." };
  try {
    const text = tidy(kind === "pdf" ? await readPdf(file) : kind === "docx" ? await readWord(file) : await file.text());
    return text ? { text } : { error: "No words found in that file. A scanned page is only a picture." };
  } catch { return { error: "That file couldn't be read. Try saving it as a PDF or text file." }; }
}
