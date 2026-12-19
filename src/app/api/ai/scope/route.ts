import { NextResponse } from "next/server";
import { QuantityItem } from "@/features/new-booklet/quantity-data";
import { ScopeResult, ScopeSection } from "@/features/new-booklet/scope-data";

type Input = { project?: Record<string, string>; answers?: Array<{ question: string; value: string }>; quantities?: QuantityItem[] };

function answer(input: Input, field: string) { return input.answers?.find((row) => row.question === field)?.value || ""; }
function section(title: string, content: string, review = false): ScopeSection { return { id: crypto.randomUUID(), title, content, status: review ? "needs-review" : "ready" }; }

function fallback(input: Input): ScopeResult {
  const p = input.project || {}; const rows = input.quantities || [];
  const items = rows.map((row) => `${row.item}${row.quantity ? ` (${row.quantity} ${row.unit})` : ""}`).join("، ");
  const services = answer(input, "الخدمات المصاحبة"); const warranty = answer(input, "الضمان والدعم");
  const serviceLevel=answer(input,"مستوى الخدمة");const workforce=answer(input,"العمالة");const isService=p.contractType==="خدمات";
  const specs = answer(input, "المواصفات"); const location = p.location || answer(input, "موقع التنفيذ");
  const duration = p.duration || answer(input, "مدة التنفيذ");
  const sections = [
    section("نطاق عمل المشروع", `${(p.needDescription||"تأمين الاحتياج الموضح في وثائق المنافسة").replace(/^(نحتاج|تحتاج الجهة إلى|الحاجة إلى)\s*/,"يتضمن نطاق المشروع ")}. ويلتزم المتعاقد ${isService?"بتنفيذ الخدمات والمخرجات":"بتوفير البنود"} المعتمدة في جدول الكميات: ${items || "لم تُحدد البنود بعد"}.`, !items),
    section("برنامج العمل ومراحل التنفيذ", `يقدم المتعاقد برنامج عمل تفصيليًا يشمل ${isService?"بدء الخدمة وتنفيذها وقياس أدائها وتسليم مخرجاتها":`التوريد والتسليم${services ? ` و${services}` : ""} والاختبار والاستلام`}، ضمن مدة ${duration || "تحتاج إلى تحديد"}، مع تحديد المسؤوليات والمخرجات لكل مرحلة.`, !duration),
    section("مكان تنفيذ الأعمال والخدمات", location ? `تنفذ الأعمال في ${location}، ويلتزم المتعاقد بالمعاينة والتنسيق قبل التوريد والتنفيذ.` : "يحتاج الموظف إلى تحديد موقع التنفيذ وأي متطلبات دخول أو مخططات مرتبطة به.", !location),
    section("المخرجات والتسليمات", `توريد البنود المطابقة للمواصفات، ومحاضر الفحص والاستلام، ووثائق التشغيل والضمان، وأي تقارير أو أدلة لازمة للتشغيل.${specs ? ` وتراعى المواصفات التالية: ${specs}` : ""}`),
    section("الاختبار ومعايير القبول", "يقبل كل بند بعد التحقق من الكمية وسلامة التوريد ومطابقة المواصفات، واجتياز اختبارات التشغيل والتكامل - إن وجدت - وتسليم الوثائق دون ملاحظات جوهرية."),
    section("التدريب ونقل المعرفة", /تدريب/.test(services) ? `يلتزم المتعاقد بتنفيذ ${services} وتقديم مواد تدريبية ووثائق تشغيل مناسبة للمستخدمين.` : "لا يظهر من الإجابات أن التدريب مطلوب. يرجى التأكيد أو حذف هذا القسم.", !/تدريب/.test(services)),
    section("الضمان والدعم الفني", warranty && !warranty.includes("غير محدد") ? `يلتزم المتعاقد بما يلي: ${warranty}، ويبدأ احتساب الضمان من تاريخ الاستلام.` : "يحتاج الموظف إلى تحديد مدة الضمان ونطاق الصيانة والدعم وأزمنة الاستجابة.", !warranty || warranty.includes("غير محدد")),
    section("متطلبات الجودة والسلامة", "يلتزم المتعاقد بالمواصفات والمقاييس المعمول بها في المملكة، وبمتطلبات الجودة والسلامة والصحة والبيئة أثناء جميع مراحل التنفيذ، وإبلاغ الجهة بأي تغيير قد يؤثر على الجودة."),
  ];
  if(isService){sections.splice(4,0,section("مستويات الخدمة ومؤشرات الأداء",serviceLevel||"يجب تحديد ساعات التغطية وأزمنة الاستجابة والمعالجة ومؤشرات قياس جودة الخدمة.",!serviceLevel),section("العمالة والكوادر",workforce||"يجب تحديد عدد الكوادر ومؤهلاتهم وخبراتهم ومواقع العمل والورديات المطلوبة.",!workforce))}
  return { sections, checks: ["تم ربط نطاق العمل بجدول الكميات المعتمد", "تم تضمين مراحل التنفيذ والاستلام", "تم تضمين متطلبات الجودة والسلامة"], warnings: sections.filter((row) => row.status === "needs-review").map((row) => `راجع قسم: ${row.title}`), mode: "rules", note: "تم إنشاء مسودة قابلة للتعديل من بيانات الكراسة وفق قواعد الصياغة." };
}

function normalize(value: unknown): ScopeSection[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 14).map((raw): ScopeSection => { const row = raw as Record<string, unknown>; return { id: crypto.randomUUID(), title: String(row.title || "").trim(), content: String(row.content || "").trim(), status: row.status === "needs-review" ? "needs-review" : "ready" }; }).filter((row) => row.title && row.content);
}

export async function POST(request: Request) {
  const input = await request.json() as Input;
  const base = process.env.AI_BASE_URL?.replace(/\/$/, ""); const key = process.env.AI_API_KEY; const model = process.env.AI_MODEL;
  if (base && key && model) try {
    const response = await fetch(`${base}/chat/completions`, { method: "POST", signal: AbortSignal.timeout(15000), headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` }, body: JSON.stringify({ model, temperature: 0.15, response_format: { type: "json_object" }, messages: [
      { role: "system", content: "أنت خبير إعداد كراسات المنافسات الحكومية السعودية. أنشئ نطاق عمل مهني بالعربية اعتماداً حصراً على المدخلات، وفق أقسام: نطاق المشروع، برنامج العمل، مكان التنفيذ، المخرجات، الاختبار والقبول، التدريب، الضمان، الجودة والسلامة. لا تخترع أرقاماً أو مددًا. أي نقص يوضع status=needs-review. تجنب العلامات التجارية والشروط الموجهة. أعد JSON: {sections:[{title,content,status}],checks:[string],warnings:[string]}." },
      { role: "user", content: JSON.stringify(input) },
    ] }) });
    if (!response.ok) throw new Error(String(response.status));
    const body = await response.json() as { choices?: Array<{ message?: { content?: string } }> }; const content = body.choices?.[0]?.message?.content;
    const parsed = content ? JSON.parse(content) as { sections?: unknown; checks?: unknown; warnings?: unknown } : {};
    const sections = normalize(parsed.sections); if (sections.length) return NextResponse.json({ sections, checks: Array.isArray(parsed.checks) ? parsed.checks.map(String) : [], warnings: Array.isArray(parsed.warnings) ? parsed.warnings.map(String) : [], mode: "ai" } satisfies ScopeResult);
  } catch (error) { console.error("Scope AI generation failed", error); }
  return NextResponse.json(fallback(input));
}
