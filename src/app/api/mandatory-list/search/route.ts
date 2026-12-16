import { NextResponse } from "next/server";
import { assessMandatoryMatch, mandatoryListSource, searchMandatoryList } from "@/lib/mandatory-list";

type MeaningResponse = { matches?: Array<{ code?: string; reason?: string }>; notListed?: boolean };

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = url.searchParams.get("q")?.trim() || "";
  const matches = searchMandatoryList(query, Number(url.searchParams.get("limit") || 8));
  return NextResponse.json({ query, status: assessMandatoryMatch(matches), matches, source: mandatoryListSource });
}

export async function POST(request: Request) {
  const { query } = await request.json() as { query?: string };
  const cleanQuery = query?.trim() || "";
  const candidates = searchMandatoryList(cleanQuery, 20);
  if (!cleanQuery || !candidates.length) return NextResponse.json({ query: cleanQuery, status: "not-listed", matches: [], mode: "rules" });

  const baseUrl = process.env.AI_BASE_URL?.replace(/\/$/, "");
  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL;
  if (baseUrl && apiKey && model) {
    try {
      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        signal: AbortSignal.timeout(15000),
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model, temperature: 0.1, response_format: { type: "json_object" },
          messages: [
            { role: "system", content: "اختر أقرب 3 بنود فقط من المرشحين المرسلين. لا تنشئ رقم بند جديدًا أبدًا. أعد JSON بالشكل {matches:[{code,reason}],notListed:boolean}. اجعل notListed=true إذا لم يطابق أي مرشح معنى الطلب فعليًا." },
            { role: "user", content: JSON.stringify({ query: cleanQuery, candidates }) },
          ],
        }),
      });
      if (!response.ok) throw new Error(String(response.status));
      const payload = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
      const parsed = JSON.parse(payload.choices?.[0]?.message?.content || "{}") as MeaningResponse;
      if (parsed.notListed) return NextResponse.json({ query: cleanQuery, status: "not-listed", matches: [], mode: "ai" });
      const byCode = new Map(candidates.map((candidate) => [candidate.code, candidate]));
      const validated = (parsed.matches || []).slice(0, 3).flatMap((choice) => {
        const candidate = choice.code ? byCode.get(choice.code) : undefined;
        return candidate ? [{ ...candidate, reason: choice.reason?.trim() || "أقرب تطابق دلالي من القائمة الإلزامية" }] : [];
      });
      if (validated.length) return NextResponse.json({ query: cleanQuery, status: "review", matches: validated, mode: "ai" });
    } catch (error) { console.error("Meaning search failed", error); }
  }

  const fallback = candidates.slice(0, 3).map((candidate) => ({ ...candidate, reason: "مرشح حسب التشابه اللغوي؛ يحتاج مراجعتك قبل الاختيار" }));
  return NextResponse.json({ query: cleanQuery, status: assessMandatoryMatch(fallback), matches: fallback, mode: "rules", note: "لم تُضبط خدمة النموذج اللغوي؛ عُرضت أقرب نتائج لغوية للمراجعة." });
}
