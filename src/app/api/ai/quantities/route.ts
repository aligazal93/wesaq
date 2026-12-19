import { NextResponse } from "next/server";
import { QuantityGenerationResult, QuantityItem } from "@/features/new-booklet/quantity-data";
import { SelectedProjectItem } from "@/features/new-booklet/selected-project-items";

type Input = {
  project?: Record<string, string>;
  answers?: Array<{ question: string; value: string }>;
  selectedItems?: SelectedProjectItem[];
};

function answerValue(input: Input, name: string) {
  return input.answers?.find((answer) => answer.question === name)?.value?.trim() || "";
}

function splitList(value: string) {
  return value.split(/\n|،|,|؛|;/).map((part) => part.trim()).filter(Boolean);
}

function fallbackItems(input: Input): QuantityItem[] {
  const itemAnswer = answerValue(input, "الأصناف");
  const quantityAnswer = answerValue(input, "الكميات");
  const specs = answerValue(input, "المواصفات");
  const services = answerValue(input, "الخدمات المصاحبة");
  const description = input.project?.needDescription?.trim() || answerValue(input, "الاحتياج");
  let names = splitList(itemAnswer);

  if (!names.length && description) {
    const candidates = ["شاشات", "أجهزة حاسب", "خوادم", "كاميرات", "طاولات", "كراسي", "طابعات", "أجهزة شبكة"];
    names = candidates.filter((candidate) => description.includes(candidate));
  }
  if (!names.length && description) names = [description.length > 90 ? `${description.slice(0, 87)}…` : description];

  const quantityParts = splitList(quantityAnswer);
  const items = names.map((name, index): QuantityItem => {
    const quantityText = quantityParts[index] || quantityParts.find((part) => part.includes(name.split(" ")[0])) || "";
    const number = quantityText.match(/[0-9٠-٩]+(?:[.,][0-9٠-٩]+)?/)?.[0] || "";
    return {
      id: crypto.randomUUID(), item: name, quantity: number, unit: "وحدة",
      specifications: specs || "تُحدد المواصفات بعد مراجعة المختص",
      source: itemAnswer ? "إجابة الموظف" : "وصف الاحتياج",
      status: number ? "suggested" : "needs-review",
      mandatoryStatus: "needs-review",
    };
  });

  if (services && !/توريد فقط|غير محدد/.test(services)) {
    items.push({ id: crypto.randomUUID(), item: services, quantity: "1", unit: "بند", specifications: "خدمة مصاحبة للتوريد", source: "إجابة الموظف", status: "suggested", mandatoryStatus: "not-listed" });
  }
  return items;
}

function normalizeItems(value: unknown): QuantityItem[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 40).map((raw): QuantityItem => {
    const row = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    return {
      id: crypto.randomUUID(),
      item: String(row.item || "").trim(), quantity: String(row.quantity || "").trim(),
      unit: String(row.unit || "وحدة").trim(), specifications: String(row.specifications || "").trim(),
      source: String(row.source || "اقتراح AI").trim(),
      status: row.status === "confirmed" ? "confirmed" : row.status === "needs-review" ? "needs-review" : "suggested",
      mandatoryStatus: row.mandatoryStatus === "listed" ? "listed" : row.mandatoryStatus === "not-listed" ? "not-listed" : "needs-review",
      mandatoryCode: String(row.mandatoryCode || "").trim(), officialName: String(row.officialName || "").trim(),
      sector: String(row.sector || "").trim(), matchScore: Number(row.matchScore || 0), matchReason: String(row.matchReason || "").trim(),
    };
  }).filter((row) => row.item);
}

export async function POST(request: Request) {
  const input = await request.json() as Input;
  if (input.selectedItems?.length) {
    const items = input.selectedItems.map((selected): QuantityItem => ({
      id: selected.id || crypto.randomUUID(), item: selected.officialName || selected.enteredName,
      quantity: selected.quantity, unit: selected.unit, specifications: "تُستكمل المواصفات من إجابات مدير المشروع ومكتبة البنود",
      source: selected.mandatoryStatus === "listed" ? "القائمة الإلزامية + اختيار مدير المشروع" : "إضافة مدير المشروع",
      status: selected.quantity.trim() ? "confirmed" : "needs-review", mandatoryStatus: selected.mandatoryStatus,
      mandatoryCode: selected.mandatoryCode, officialName: selected.officialName, sector: selected.sector,
      matchScore: selected.matchScore, matchReason: selected.matchReason,
    }));
    return NextResponse.json({ items, mode: "rules", note: "تم بناء الجدول مباشرة من البنود والكميات التي اعتمدها مدير المشروع." } satisfies QuantityGenerationResult);
  }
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
          model, temperature: 0.2,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: "أنت مختص مشتريات حكومية. أنشئ جدول كميات مبدئيًا من المعلومات فقط، ولا تخترع كميات. أعد JSON بالشكل {items:[{item,quantity,unit,specifications,source,status}]}. status تكون suggested عند وجود أساس واضح أو needs-review عند نقص الكمية/المعلومة. افصل الخدمات المصاحبة كبنود مستقلة عند الحاجة." },
            { role: "user", content: JSON.stringify(input) },
          ],
        }),
      });
      if (!response.ok) throw new Error(`AI request failed: ${response.status}`);
      const payload = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
      const content = payload.choices?.[0]?.message?.content;
      const parsed = content ? JSON.parse(content) as { items?: unknown } : {};
      const items = normalizeItems(parsed.items);
      if (items.length) return NextResponse.json({ items, mode: "ai" } satisfies QuantityGenerationResult);
    } catch (error) {
      console.error("Quantity AI generation failed", error);
    }
  }

  return NextResponse.json({
    items: fallbackItems(input), mode: "rules",
    note: baseUrl && apiKey && model ? "تعذر الاتصال بخدمة التحليل؛ تم إنشاء مسودة من الإجابات." : "تم إنشاء مسودة منظمة من بيانات المشروع وإجاباتك، ويمكن تعديلها يدويًا.",
  } satisfies QuantityGenerationResult);
}
