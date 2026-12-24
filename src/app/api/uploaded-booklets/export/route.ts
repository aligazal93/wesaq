import { NextResponse } from "next/server";
import { AlignmentType, Document, HeadingLevel, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from "docx";
import { PDFDocument, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import JSZip from "jszip";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { UploadedBookletAnalysis, UploadMechanism } from "@/features/upload-booklet/types";
import { buildSectionNine, LocalContentSection } from "@/features/upload-booklet/local-content-texts";

export const runtime = "nodejs";

const cell = (text: string, bold = false) => new TableCell({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text, bold })] })] });

type ExportBody = { analysis: UploadedBookletAnalysis; mechanisms: UploadMechanism[]; selectedIds: string[]; authorityResponse?: string };

function decodeXml(value: string) {
  return value.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
}

function encodeXml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

function xmlText(value: string) {
  return decodeXml(Array.from(value.matchAll(/<w:t\b[^>]*>([\s\S]*?)<\/w:t>/g), (match) => match[1]).join(""));
}

function replaceCellText(cellXml: string, value: string) {
  let replaced = false;
  return cellXml.replace(/<w:t\b([^>]*)>[\s\S]*?<\/w:t>/g, (_match, attributes: string) => {
    if (replaced) return `<w:t${attributes}></w:t>`;
    replaced = true;
    return `<w:t${attributes}>${encodeXml(value)}</w:t>`;
  });
}

function replaceParagraphText(paragraphXml: string, value: string) {
  let replaced = false;
  return paragraphXml.replace(/<w:t\b([^>]*)>[\s\S]*?<\/w:t>/g, (_match, attributes: string) => {
    if (replaced) return `<w:t${attributes}></w:t>`;
    replaced = true;
    return `<w:t${attributes}>${encodeXml(value)}</w:t>`;
  });
}

function sectionParagraphXml(text: string, heading = false) {
  return `<w:p><w:pPr><w:bidi/>${heading ? "<w:keepNext/><w:spacing w:before=\"180\" w:after=\"80\"/>" : "<w:spacing w:after=\"100\"/>"}</w:pPr><w:r><w:rPr><w:rtl/>${heading ? "<w:b/>" : ""}</w:rPr><w:t xml:space="preserve">${encodeXml(text)}</w:t></w:r></w:p>`;
}

function sectionNineXml(sections: LocalContentSection[]) {
  return sections.map((section) => [sectionParagraphXml(section.heading, true), ...section.paragraphs.map((paragraph) => sectionParagraphXml(paragraph))].join("")).join("");
}

function replaceSectionNine(xml: string, sections: LocalContentSection[]) {
  const paragraphs = Array.from(xml.matchAll(/<w:p\b[\s\S]*?<\/w:p>/g));
  const headingIndexes = paragraphs.map((paragraph, index) => /القسم التاسع\s*[:：]?\s*متطلبات المحتوى المحلي/.test(xmlText(paragraph[0])) ? index : -1).filter((index) => index >= 0);
  const headingIndex = headingIndexes.at(-1);
  if (headingIndex === undefined) return xml;
  const nextIndex = paragraphs.findIndex((paragraph, index) => index > headingIndex && /القسم العاشر\s*[:：]?/.test(xmlText(paragraph[0])));
  if (nextIndex < 0) return xml;
  const start = (paragraphs[headingIndex].index || 0) + paragraphs[headingIndex][0].length;
  const end = paragraphs[nextIndex].index || start;
  return `${xml.slice(0, start)}${sectionNineXml(sections)}${xml.slice(end)}`;
}

function updateOriginalDocumentXml(xml: string, body: ExportBody, annexes: string[]) {
  let quantityTableUpdated = false;
  let updated = xml.replace(/<w:tbl\b[\s\S]*?<\/w:tbl>/g, (tableXml) => {
    if (quantityTableUpdated) return tableXml;
    const rows = tableXml.match(/<w:tr\b[\s\S]*?<\/w:tr>/g) || [];
    const headerIndex = rows.findIndex((row) => /البند|الوصف|المواصفات/.test(xmlText(row)) && /الكمية/.test(xmlText(row)));
    if (headerIndex < 0) return tableXml;
    const headers = (rows[headerIndex].match(/<w:tc\b[\s\S]*?<\/w:tc>/g) || []).map(xmlText);
    const descriptionIndex = headers.findIndex((header) => /البند|الوصف|المواصفات/.test(header));
    const specificationsIndex = headers.findIndex((header) => /^(?:المواصفات(?: الفنية)?)$/.test(header.trim()));
    const listedIndex = headers.findIndex((header) => /القائمة الإلزامية|منتج.*إلزام/.test(header));
    const codeIndex = headers.findIndex((header) => /الرمز|الكود/.test(header));
    if (descriptionIndex < 0) return tableXml;
    let rowCursor = 0;
    const result = tableXml.replace(/<w:tr\b[\s\S]*?<\/w:tr>/g, (rowXml, offset) => {
      if (offset <= tableXml.indexOf(rows[headerIndex])) return rowXml;
      const item = body.analysis.items[rowCursor++];
      if (!item) return rowXml;
      let cellCursor = 0;
      return rowXml.replace(/<w:tc\b[\s\S]*?<\/w:tc>/g, (cellXml) => {
        const index = cellCursor++;
        if (index === descriptionIndex) return replaceCellText(cellXml, item.description);
        if (index === specificationsIndex && item.specifications !== undefined) return replaceCellText(cellXml, item.specifications);
        if (index === listedIndex) return replaceCellText(cellXml, item.listed ? item.officialName || "نعم" : "لا");
        if (index === codeIndex) return replaceCellText(cellXml, item.code || "");
        return cellXml;
      });
    });
    quantityTableUpdated = true;
    return result;
  });

  updated = replaceSectionNine(updated, buildSectionNine(body.analysis, body.selectedIds, body.authorityResponse));
  if (annexes.length) {
    updated = updated.replace(/<w:p\b[\s\S]*?<\/w:p>/g, (paragraphXml) =>
      /ملاحق المحتوى المحلي/.test(xmlText(paragraphXml)) && /تضاف|تُضاف/.test(xmlText(paragraphXml))
        ? replaceParagraphText(paragraphXml, `ملاحق المحتوى المحلي: ${annexes.join("، ")}`)
        : paragraphXml,
    );
  }
  return updated;
}

async function exportDocx(original: File, body: ExportBody, annexes: string[]) {
  const zip = await JSZip.loadAsync(await original.arrayBuffer());
  const documentFile = zip.file("word/document.xml");
  if (!documentFile) throw new Error("Invalid DOCX: word/document.xml is missing");
  const xml = await documentFile.async("string");
  zip.file("word/document.xml", updateOriginalDocumentXml(xml, body, annexes));
  const buffer = await zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
  return new NextResponse(buffer, { headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "Content-Disposition": `attachment; filename="updated-booklet-${Date.now()}.docx"` } });
}

async function exportPdf(original: File, body: ExportBody, annexes: string[]) {
  const pdf = await PDFDocument.load(await original.arrayBuffer());
  pdf.registerFontkit(fontkit);
  const fontBytes = await readFile(path.join(process.cwd(), "public", "assets", "readex-pro.ttf"));
  const font = await pdf.embedFont(fontBytes, { subset: true });
  const width = 595; const height = 842; const margin = 48; const size = 12; const lineHeight = 22;
  let page = pdf.addPage([width, height]); let y = height - margin;
  const line = (text: string, fontSize = size, color = rgb(0.05, 0.07, 0.2)) => {
    const chunks = text.match(/.{1,90}(?:\s|$)|.{1,90}/g) || [text];
    chunks.forEach((chunk) => {
      if (y < margin + lineHeight) { page = pdf.addPage([width, height]); y = height - margin; }
      const safe = chunk.trim();
      page.drawText(safe, { x: Math.max(margin, width - margin - font.widthOfTextAtSize(safe, fontSize)), y, size: fontSize, font, color });
      y -= fontSize + 10;
    });
  };
  line("القسم التاسع: متطلبات المحتوى المحلي", 19, rgb(0.08, 0.3, 0.24)); y -= 5;
  buildSectionNine(body.analysis, body.selectedIds, body.authorityResponse).forEach((section) => { line(section.heading, 14); section.paragraphs.forEach((paragraph) => line(paragraph, 10, rgb(0.3, 0.33, 0.45))); y -= 7; });
  y -= 12; line("بيانات منتجات القائمة الإلزامية", 17, rgb(0.08, 0.3, 0.24));
  body.analysis.items.filter((item) => item.listed).forEach((item) => line(`${item.no} - ${item.officialName || item.description} - الرمز: ${item.code}`, 9));
  y -= 12; line("القسم الحادي عشر: ملاحق المحتوى المحلي", 17, rgb(0.08, 0.3, 0.24));
  annexes.forEach((name) => line(`• ${name}`, 11));
  return new NextResponse(await pdf.save(), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="updated-booklet-${Date.now()}.pdf"` } });
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") || "";
  let body: ExportBody; let original: File | null = null;
  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    body = JSON.parse(String(form.get("data") || "{}")) as ExportBody;
    const candidate = form.get("file"); original = candidate instanceof File ? candidate : null;
  } else body = await request.json() as ExportBody;
  const selected = body.mechanisms.filter((item) => body.selectedIds.includes(item.id));
  if (!body.analysis?.items?.length || !selected.length) return NextResponse.json({ error: "بيانات التصدير غير مكتملة." }, { status: 400 });
  const annexes = Array.from(new Set(selected.flatMap((item) => item.annexes)));
  const sectionNine = buildSectionNine(body.analysis, body.selectedIds, body.authorityResponse);
  if (body.analysis.sourceType === "pdf") {
    if (!original) return NextResponse.json({ error: "ملف PDF الأصلي مطلوب لإنشاء النسخة المدمجة." }, { status: 400 });
    return exportPdf(original, body, annexes);
  }
  if (original) return exportDocx(original, body, annexes);
  const document = new Document({ sections: [{ properties: {}, children: [
    new Paragraph({ heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER, children: [new TextRun(body.analysis.name || "الكراسة المحدثة")] }),
    new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun(`الجهة: ${body.analysis.entity || "غير محددة"}`)] }),
    new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun(`مدة العقد: ${body.analysis.durationMonths || "—"} شهرًا`)] }),
    new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun(`مكان التنفيذ: ${body.analysis.location || "غير محدد"}`)] }),
    new Paragraph({ heading: HeadingLevel.HEADING_1, alignment: AlignmentType.RIGHT, children: [new TextRun("القسم التاسع: متطلبات المحتوى المحلي")] }),
    ...sectionNine.flatMap((section) => [new Paragraph({ heading: HeadingLevel.HEADING_2, alignment: AlignmentType.RIGHT, children: [new TextRun(section.heading)] }), ...section.paragraphs.map((paragraph) => new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun(paragraph)] }))]),
    new Paragraph({ heading: HeadingLevel.HEADING_1, alignment: AlignmentType.RIGHT, children: [new TextRun("جدول الكميات")]}),
    new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [
      new TableRow({ tableHeader: true, children: [cell("الرقم", true), cell("الوصف", true), cell("الوحدة", true), cell("الكمية", true), cell("منتج من القائمة الإلزامية", true), cell("الرمز", true)] }),
      ...body.analysis.items.map((item) => new TableRow({ children: [cell(String(item.no)), cell([item.description, item.specifications].filter(Boolean).join(" — ")), cell(item.unit), cell(String(item.qty)), cell(item.listed ? item.officialName || "نعم" : "لا"), cell(item.code || "—")] })),
    ] }),
    new Paragraph({ heading: HeadingLevel.HEADING_1, alignment: AlignmentType.RIGHT, children: [new TextRun("القسم الحادي عشر: ملاحق المحتوى المحلي")] }),
    ...annexes.map((name) => new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun(`• ${name}`)] })),
  ] }] });
  const buffer = await Packer.toBuffer(document);
  return new NextResponse(new Uint8Array(buffer), { headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "Content-Disposition": `attachment; filename="updated-booklet-${Date.now()}.docx"` } });
}
