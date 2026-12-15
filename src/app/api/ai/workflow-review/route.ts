import { NextResponse } from "next/server";
import type { SavedBooklet, WorkflowAnalysis, WorkflowCheck, WorkflowOpportunity } from "@/features/booklets/saved-booklets";

type Input = { booklet?: SavedBooklet };

function clamp(value: number, min = 0, max = 100) {
  return Math.min(max, Math.max(min, Math.round(value)));
}

function strings(value: unknown, limit = 8) {
  if (!Array.isArray(value)) return [];
  return value.map(String).map((item) => item.trim()).filter(Boolean).slice(0, limit);
}

function numericQuantity(value: string) {
  const normalized = value.replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))).replace(/,/g, "");
  return Number(normalized.match(/[0-9.]+/)?.[0] || 0);
}

function fallback(booklet: SavedBooklet, startedAt: number): WorkflowAnalysis {
  const projectValues = [
    booklet.project.projectName,
    booklet.project.department,
    booklet.project.duration,
    booklet.project.expectedStartDate,
    booklet.project.location,
    booklet.project.needDescription,
    booklet.project.isDivisible,
    booklet.project.sector,
  ];
  const filledProjectFields = projectValues.filter((value) => value?.trim()).length;
  const confirmedRows = booklet.quantities.filter((row) => row.status === "confirmed").length;
  const reviewedRows = booklet.quantities.filter((row) => row.item.trim() && row.quantity.trim() && row.specifications.trim()).length;
  const readyScopeSections = booklet.scope.sections.filter((row) => row.status === "ready").length;
  const costedRows = booklet.cost.items.filter((row) => row.quantity > 0 && row.unitPrice > 0).length;
  const projectRatio = filledProjectFields / projectValues.length;
  const quantityRatio = booklet.quantities.length ? reviewedRows / booklet.quantities.length : 0;
  const scopeRatio = booklet.scope.sections.length ? readyScopeSections / booklet.scope.sections.length : 0;
  const costRatio = booklet.cost.items.length ? costedRows / booklet.cost.items.length : 0;
  const completenessScore = clamp((projectRatio * 35) + (quantityRatio * 30) + (scopeRatio * 25) + (costRatio * 10));
  const matchScore = clamp((quantityRatio * 60) + ((booklet.quantities.length ? confirmedRows / booklet.quantities.length : 0) * 40));

  const checks: WorkflowCheck[] = [
    {
      label: "بيانات المشروع",
      detail: `${filledProjectFields} من ${projectValues.length} حقول أساسية مكتملة`,
      status: filledProjectFields === projectValues.length ? "passed" : "warning",
    },
    {
      label: "جدول الكميات",
      detail: booklet.quantities.length ? `${reviewedRows} من ${booklet.quantities.length} بنود تحتوي على كمية ومواصفات` : "لم تُضف بنود بعد",
      status: !booklet.quantities.length ? "missing" : reviewedRows === booklet.quantities.length ? "passed" : "warning",
    },
    {
      label: "نطاق العمل",
      detail: `${readyScopeSections} من ${booklet.scope.sections.length} أقسام جاهزة`,
      status: !booklet.scope.sections.length ? "missing" : readyScopeSections === booklet.scope.sections.length ? "passed" : "warning",
    },
    {
      label: "التكلفة التقديرية",
      detail: `${costedRows} من ${booklet.cost.items.length} بنود مسعرة`,
      status: !booklet.cost.items.length ? "missing" : costedRows === booklet.cost.items.length ? "passed" : "warning",
    },
  ];

  const risks = [
    ...booklet.scope.warnings,
    ...checks.filter((check) => check.status !== "passed").map((check) => `${check.label}: ${check.detail}`),
  ].filter((value, index, values) => values.indexOf(value) === index).slice(0, 8);

  const recommendations = checks
    .filter((check) => check.status !== "passed")
    .map((check) => `استكمال ${check.label} قبل الطرح النهائي`)
    .slice(0, 6);

  const opportunities: WorkflowOpportunity[] = booklet.quantities.slice(0, 8).map((row) => ({
    name: row.item,
    count: numericQuantity(row.quantity),
    reason: row.specifications || "يحتاج البند إلى مراجعة مواصفاته",
  }));

  const targetRate = clamp(15 + (completenessScore * 0.2) + (matchScore * 0.1), 15, 55);
  return {
    mode: "rules",
    generatedAt: new Date().toISOString(),
    durationMs: Date.now() - startedAt,
    summary: `تم تحليل ${booklet.quantities.length} بندًا و${booklet.scope.sections.length} أقسام من نطاق العمل لعقد ${booklet.project.contractType}.`,
    targetRate,
    targetRateBasis: `تقدير احتياطي محسوب من اكتمال بيانات المشروع (${completenessScore}%) وجاهزية بنود الكميات (${matchScore}%). يلزم اعتماده من المختص.`,
    confidence: completenessScore >= 85 ? "high" : completenessScore >= 60 ? "medium" : "low",
    completenessScore,
    matchScore,
    detectedIssueCount: risks.length,
    autoCorrectionCount: 0,
    checks,
    risks,
    recommendations,
    opportunities,
    note: "تعذر استخدام خدمة AI الخارجية؛ عُرض تحليل احتياطي مشتق من بيانات الكراسة من دون بيانات تجريبية.",
  };
}

function normalizeChecks(value: unknown, fallbackChecks: WorkflowCheck[]) {
  if (!Array.isArray(value)) return fallbackChecks;
  const checks = value.slice(0, 10).map((raw): WorkflowCheck => {
    const row = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    const status = row.status === "passed" || row.status === "missing" ? row.status : "warning";
    return { label: String(row.label || "").trim(), detail: String(row.detail || "").trim(), status };
  }).filter((row) => row.label && row.detail);
  return checks.length ? checks : fallbackChecks;
}

function normalizeOpportunities(value: unknown, fallbackRows: WorkflowOpportunity[]) {
  if (!Array.isArray(value)) return fallbackRows;
  const rows = value.slice(0, 8).map((raw): WorkflowOpportunity => {
    const row = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    return {
      name: String(row.name || "").trim(),
      count: Math.max(0, Number(row.count || 0)),
      reason: String(row.reason || "").trim(),
    };
  }).filter((row) => row.name);
  return rows.length ? rows : fallbackRows;
}

export async function POST(request: Request) {
  const startedAt = Date.now();
  const input = await request.json() as Input;
  if (!input.booklet) return NextResponse.json({ message: "بيانات الكراسة مطلوبة" }, { status: 400 });

  const rulesResult = fallback(input.booklet, startedAt);
  const baseUrl = process.env.AI_BASE_URL?.replace(/\/$/, "");
  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL;

  if (baseUrl && apiKey && model) {
    try {
      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        signal: AbortSignal.timeout(20000),
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model,
          temperature: 0.1,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content: "أنت مراجع كراسات منافسات حكومية سعودية. حلّل حصراً البيانات المرسلة ولا تخترع أسماء أو أرقام أو موافقات أو مصادر. اقترح نسبة محتوى محلي استرشادية من 0 إلى 100 مع أساس واضح وثقة، وحدد اكتمال الملف ومخاطره وتوصياته وفرص البنود. أعد JSON فقط بالشكل: {summary,targetRate,targetRateBasis,confidence,completenessScore,matchScore,detectedIssueCount,checks:[{label,detail,status}],risks:[string],recommendations:[string],opportunities:[{name,count,reason}]}. status واحدة من passed,warning,missing والثقة high,medium,low. إذا كانت المعلومة غير كافية صرّح بذلك في الأساس وخفّض الثقة.",
            },
            { role: "user", content: JSON.stringify(input.booklet) },
          ],
        }),
      });
      if (!response.ok) throw new Error(`AI request failed: ${response.status}`);
      const body = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
      const content = body.choices?.[0]?.message?.content;
      const parsed = content ? JSON.parse(content) as Record<string, unknown> : {};
      const summary = String(parsed.summary || "").trim();
      if (!summary) throw new Error("AI response did not contain a summary");

      const targetRateValue = Number(parsed.targetRate);
      const analysis: WorkflowAnalysis = {
        mode: "ai",
        generatedAt: new Date().toISOString(),
        durationMs: Date.now() - startedAt,
        summary,
        targetRate: Number.isFinite(targetRateValue) ? clamp(targetRateValue) : rulesResult.targetRate,
        targetRateBasis: String(parsed.targetRateBasis || rulesResult.targetRateBasis).trim(),
        confidence: parsed.confidence === "high" || parsed.confidence === "medium" ? parsed.confidence : "low",
        completenessScore: clamp(Number(parsed.completenessScore ?? rulesResult.completenessScore)),
        matchScore: clamp(Number(parsed.matchScore ?? rulesResult.matchScore)),
        detectedIssueCount: Math.max(0, Number(parsed.detectedIssueCount ?? rulesResult.detectedIssueCount)),
        autoCorrectionCount: 0,
        checks: normalizeChecks(parsed.checks, rulesResult.checks),
        risks: strings(parsed.risks),
        recommendations: strings(parsed.recommendations),
        opportunities: normalizeOpportunities(parsed.opportunities, rulesResult.opportunities),
      };
      return NextResponse.json(analysis);
    } catch (error) {
      console.error("Workflow AI review failed", error);
    }
  }

  return NextResponse.json(rulesResult);
}
