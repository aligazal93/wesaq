import mammoth from "mammoth";

export async function readBookletDocument(file: File, includePdfTables = false) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (file.name.toLowerCase().endsWith(".docx")) {
    const buffer = Buffer.from(bytes);
    const [raw, converted] = await Promise.all([
      mammoth.extractRawText({ buffer }),
      mammoth.convertToHtml({ buffer }),
    ]);
    return { text: raw.value, html: converted.value, tables: [] as string[][][] };
  }

  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: bytes });
  try {
    const { text } = await parser.getText();
    const tables = includePdfTables
      ? await parser.getTable().then((result) => result.pages.flatMap((page) => page.tables)).catch(() => [])
      : [];
    return { text, html: "", tables };
  } finally {
    await parser.destroy();
  }
}

export function plainBookletCell(value: string) {
  return value.replace(/<[^>]+>/g, " ")
    .replace(/&(?:nbsp|amp|lt|gt|quot|#39);/g, (entity) => ({
      "&nbsp;": " ", "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'",
    })[entity] ?? entity)
    .replace(/\s+/g, " ").trim();
}

export function readWordTables(html: string) {
  return (html.match(/<table\b[\s\S]*?<\/table>/gi) || []).map((table) =>
    (table.match(/<tr\b[\s\S]*?<\/tr>/gi) || []).map((row) =>
      (row.match(/<t[dh]\b[\s\S]*?<\/t[dh]>/gi) || []).map(plainBookletCell),
    ),
  );
}
