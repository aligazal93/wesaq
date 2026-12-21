import { NextResponse } from "next/server";
import { AlignmentType, Document, HeadingLevel, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from "docx";
import { PDFDocument, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { UploadedBookletAnalysis, UploadMechanism } from "@/features/upload-booklet/types";

export const runtime = "nodejs";

const cell = (text: string, bold = false) => new TableCell({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text, bold })] })] });

type ExportBody = { analysis: UploadedBookletAnalysis; mechanisms: UploadMechanism[]; selectedIds: string[]; authorityResponse?: string };

async function exportPdf(original: File, body: ExportBody, selected: UploadMechanism[], annexes: string[]) {
  const pdf = await PDFDocument.load(await original.arrayBuffer());
  pdf.registerFontkit(fontkit);
  const fontBytes = await readFile(path.join(process.cwd(), "public", "assets", "readex-pro.ttf"));
  const font = await pdf.embedFont(fontBytes, { subset: true });
  const width = 595; const height = 842; const margin = 48; const size = 12; const lineHeight = 22;
  let page = pdf.addPage([width, height]); let y = height - margin;
  const line = (text: string, fontSize = size, color = rgb(0.05, 0.07, 0.2)) => {
    if (y < margin + lineHeight) { page = pdf.addPage([width, height]); y = height - margin; }
    const safe = text.length > 105 ? `${text.slice(0, 102)}…` : text;
    page.drawText(safe, { x: Math.max(margin, width - margin - font.widthOfTextAtSize(safe, fontSize)), y, size: fontSize, font, color });
    y -= fontSize + 10;
  };
  line("القسم التاسع: متطلبات المحتوى المحلي", 19, rgb(0.08, 0.3, 0.24)); y -= 5;
  selected.forEach((item) => { line(item.label, 14); line(item.reason, 10, rgb(0.3, 0.33, 0.45)); line(`المرجع: ${item.reference}`, 9, rgb(0.42, 0.45, 0.55)); y -= 7; });
  if (body.authorityResponse) { line("إفادة الهيئة (محاكاة)", 14); line(body.authorityResponse, 10); }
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
  if (body.analysis.sourceType === "pdf") {
    if (!original) return NextResponse.json({ error: "ملف PDF الأصلي مطلوب لإنشاء النسخة المدمجة." }, { status: 400 });
    return exportPdf(original, body, selected, annexes);
  }
  const document = new Document({ sections: [{ properties: {}, children: [
    new Paragraph({ heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER, children: [new TextRun(body.analysis.name || "الكراسة المحدثة")] }),
    new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun(`الجهة: ${body.analysis.entity || "غير محددة"}`)] }),
    new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun(`مدة العقد: ${body.analysis.durationMonths || "—"} شهرًا`)] }),
    new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun(`مكان التنفيذ: ${body.analysis.location || "غير محدد"}`)] }),
    new Paragraph({ heading: HeadingLevel.HEADING_1, alignment: AlignmentType.RIGHT, children: [new TextRun("القسم التاسع: متطلبات المحتوى المحلي")] }),
    ...selected.flatMap((item) => [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: item.label, bold: true })] }), new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun(`${item.reason} المرجع: ${item.reference}`)] })]),
    ...(body.authorityResponse ? [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun(`إفادة الهيئة (محاكاة): ${body.authorityResponse}`)] })] : []),
    new Paragraph({ heading: HeadingLevel.HEADING_1, alignment: AlignmentType.RIGHT, children: [new TextRun("جدول الكميات")]}),
    new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [
      new TableRow({ tableHeader: true, children: [cell("الرقم", true), cell("الوصف", true), cell("الوحدة", true), cell("الكمية", true), cell("منتج من القائمة الإلزامية", true), cell("الرمز", true)] }),
      ...body.analysis.items.map((item) => new TableRow({ children: [cell(String(item.no)), cell(item.description), cell(item.unit), cell(String(item.qty)), cell(item.listed ? item.officialName || "نعم" : "لا"), cell(item.code || "—")] })),
    ] }),
    new Paragraph({ heading: HeadingLevel.HEADING_1, alignment: AlignmentType.RIGHT, children: [new TextRun("القسم الحادي عشر: ملاحق المحتوى المحلي")] }),
    ...annexes.map((name) => new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun(`• ${name}`)] })),
  ] }] });
  const buffer = await Packer.toBuffer(document);
  return new NextResponse(new Uint8Array(buffer), { headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "Content-Disposition": `attachment; filename="updated-booklet-${Date.now()}.docx"` } });
}
