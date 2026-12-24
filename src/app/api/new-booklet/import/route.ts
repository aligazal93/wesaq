import { NextResponse } from "next/server";
import { readBookletDocument } from "@/lib/booklet-document";
import { extractOldBooklet } from "@/features/new-booklet/extract-old-booklet";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || !file.size) {
    return NextResponse.json({ error: "اختر ملف كراسة لرفعه." }, { status: 400 });
  }
  if (!/\.(docx|pdf)$/i.test(file.name)) {
    return NextResponse.json({ error: "اختر ملف Word (.docx) أو PDF نصيًا." }, { status: 415 });
  }
  if (file.size > 20 * 1024 * 1024) {
    return NextResponse.json({ error: "حجم الملف يتجاوز 20 ميجابايت." }, { status: 413 });
  }
  try {
    const document = await readBookletDocument(file, true);
    if (!document.text.trim()) {
      return NextResponse.json({ error: "تعذر استخراج نص من الملف. اختر كراسة Word أو PDF قابلًا لتحديد النص." }, { status: 422 });
    }
    const result = extractOldBooklet(file.name, document);
    if (!Object.values(result.project).some(Boolean) && !result.scope.length && !result.quantities.length) {
      return NextResponse.json({ error: "تعذر العثور على بيانات مشروع أو نطاق عمل أو جدول كميات يمكن استيراده." }, { status: 422 });
    }
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "تعذرت قراءة الملف. تحقق من سلامته وأنه غير محمي بكلمة مرور." }, { status: 422 });
  }
}
