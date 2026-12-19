import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { title, text } = await request.json() as { title?: string; text?: string };
  const original = text?.trim() || "";
  if (!original) return NextResponse.json({ text: original, mode: "rules", note: "لا يوجد نص لإعادة صياغته." });
  const baseUrl = process.env.AI_BASE_URL?.replace(/\/$/, "");
  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL;
  if (baseUrl && apiKey && model) {
    try {
      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST", signal: AbortSignal.timeout(15000),
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model, temperature: 0.15, response_format: { type: "json_object" },
          messages: [
            { role: "system", content: "أعد صياغة بند كراسة شروط ومواصفات بلغة عربية نظامية واضحة. حافظ على المعنى نفسه تمامًا. ممنوع إضافة أرقام أو مدد أو غرامات أو التزامات أو مراجع غير موجودة في النص الأصلي. أعد JSON بالشكل {text:string}." },
            { role: "user", content: JSON.stringify({ title, text: original }) },
          ],
        }),
      });
      if (!response.ok) throw new Error(String(response.status));
      const payload = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
      const parsed = JSON.parse(payload.choices?.[0]?.message?.content || "{}") as { text?: string };
      if (parsed.text?.trim()) return NextResponse.json({ text: parsed.text.trim(), mode: "ai" });
    } catch (error) { console.error("Clause rephrase failed", error); }
  }
  const rewritten = original.replace(/\s+/g, " ").replace(/\s*([،؛.])\s*/g, "$1 ").trim().replace(/[.،؛]\s*$/, "");
  return NextResponse.json({ text: `${rewritten}.`, mode: "rules", note: "تم تنسيق الصياغة لغويًا بقواعد محلية؛ راجع النص قبل اعتماده." });
}
