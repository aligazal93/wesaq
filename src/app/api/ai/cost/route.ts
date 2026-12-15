import { NextResponse } from "next/server";
import { CostItem, CostResult } from "@/features/new-booklet/cost-data";
import { QuantityItem } from "@/features/new-booklet/quantity-data";
type Input = { project?: Record<string, string>; quantities?: QuantityItem[]; scope?: unknown };
function digits(value: string) { const normalized = value.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/,/g, ""); return Number(normalized.match(/[0-9.]+/)?.[0] || 0); }
function normalize(value: unknown): CostItem[] { if (!Array.isArray(value)) return []; return value.map((raw): CostItem => { const row = raw as Record<string, unknown>; return { id: crypto.randomUUID(), item: String(row.item || ""), quantity: Number(row.quantity || 0), unit: String(row.unit || "وحدة"), unitPrice: Number(row.unitPrice || 0), confidence: row.confidence === "high" ? "high" : row.confidence === "medium" ? "medium" : "low", basis: String(row.basis || "تقدير AI يحتاج مراجعة") }; }).filter((row) => row.item); }
export async function POST(request: Request) {
  const input = await request.json() as Input; const base = process.env.AI_BASE_URL?.replace(/\/$/, ""); const key = process.env.AI_API_KEY; const model = process.env.AI_MODEL;
  if (base && key && model) try { const response = await fetch(`${base}/chat/completions`, { method: "POST", signal: AbortSignal.timeout(15000), headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` }, body: JSON.stringify({ model, temperature: 0.1, response_format: { type: "json_object" }, messages: [
    { role: "system", content: "أنت مقدر تكاليف مشتريات في السعودية. قدّر سعر الوحدة بالريال لكل بند وفق الوصف والمواصفات. لا تدّع وجود عقود أو مصادر لم تُعط لك. ضع confidence=low عند ضعف البيانات واشرح basis باختصار. أعد JSON {items:[{item,quantity,unit,unitPrice,confidence,basis}]}" }, { role: "user", content: JSON.stringify(input) }
  ] }) }); if (!response.ok) throw new Error(String(response.status)); const body = await response.json() as { choices?: Array<{ message?: { content?: string } }> }; const parsed = JSON.parse(body.choices?.[0]?.message?.content || "{}") as { items?: unknown }; const items = normalize(parsed.items); if (items.length) return NextResponse.json({ items, mode: "ai" } satisfies CostResult); } catch (error) { console.error("Cost AI generation failed", error); }
  const items = (input.quantities || []).map((row): CostItem => ({ id: crypto.randomUUID(), item: row.item, quantity: digits(row.quantity), unit: row.unit, unitPrice: 0, confidence: "low", basis: "أدخل سعر الوحدة أو فعّل خدمة AI" }));
  return NextResponse.json({ items, mode: "manual", note: "لم يتم ضبط خدمة AI؛ أضف أسعار الوحدات يدويًا لإكمال التقدير." } satisfies CostResult);
}
