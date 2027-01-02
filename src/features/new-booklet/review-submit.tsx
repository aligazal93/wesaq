"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createBooklet } from "@/features/booklets/saved-booklets";
import { clearProjectDraft, isImportedBooklet, loadAssistantAnswers, loadProjectDraft } from "./booklet-draft";
import { CostResult } from "./cost-data";
import { QuantityItem } from "./quantity-data";
import { ScopeResult } from "./scope-data";
import { WizardStepper } from "./wizard-stepper";

const money = new Intl.NumberFormat("ar-SA", { maximumFractionDigits: 0 });

export function ReviewSubmit() {
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  const [quantities, setQuantities] = useState<QuantityItem[]>([]);
  const [scope, setScope] = useState<ScopeResult>({ sections: [], checks: [], warnings: [], mode: "rules" });
  const [cost, setCost] = useState<CostResult>({ items: [], mode: "manual" });
  const [status, setStatus] = useState<"idle" | "draft" | "sent">("idle");
  const [reviewNote, setReviewNote] = useState("");

  useEffect(() => {
    setQuantities(JSON.parse(localStorage.getItem("wesaq:new-booklet-quantities") || "[]") as QuantityItem[]);
    setScope(JSON.parse(localStorage.getItem("wesaq:new-booklet-scope") || '{"sections":[],"checks":[],"warnings":[],"mode":"rules"}') as ScopeResult);
    setCost(JSON.parse(localStorage.getItem("wesaq:new-booklet-cost") || '{"items":[],"mode":"manual"}') as CostResult);
    setLoaded(true);
  }, []);

  const project = loaded ? loadProjectDraft() : null;
  const imported = loaded && isImportedBooklet();
  const total = cost.items.reduce((sum, row) => sum + row.quantity * row.unitPrice, 0);
  const checks = [
    { path: "details", action: "استكمل بيانات المشروع", text: "بيانات المشروع الأساسية متوفرة", ok: Boolean(project?.projectName && project.needDescription && (!imported || project.contractType)) },
    { path: "quantities", action: "أضف بنود الكميات", text: `جدول الكميات يحتوي على ${quantities.length} بند`, ok: quantities.length > 0 },
    { path: "quantities", action: "حدّد الكميات والوحدات", text: "كل بنود الكميات محددة الكمية والوحدة", ok: quantities.length > 0 && quantities.every((row) => row.quantity && row.unit) },
    { path: "quantities", action: "وثّق حالة القائمة الإلزامية", text: "حالة القائمة الإلزامية موثقة لكل بند", ok: quantities.length > 0 && quantities.every((row) => row.mandatoryStatus === "listed" || row.mandatoryStatus === "not-listed") },
    { path: "scope", action: "استكمل أقسام نطاق العمل", text: `نطاق العمل يحتوي على ${scope.sections.length} أقسام`, ok: imported ? scope.sections.some((section) => section.content.trim()) : scope.sections.length >= 6 },
    { path: "scope", action: "راجع الأقسام المعلّقة", text: "لا توجد أقسام في نطاق العمل تحتاج مراجعة", ok: scope.sections.length > 0 && scope.sections.every((row) => row.status === "ready") },
    { path: "cost", action: "استكمل أسعار البنود", text: "التكلفة التقديرية مكتملة لكل البنود", ok: cost.items.length > 0 && cost.items.every((row) => row.unitPrice > 0) },
  ];
  const gaps = checks.filter(row => !row.ok);
  const ready = gaps.length === 0;

  function submit() {
    if (!project || !ready) return;
    createBooklet({ project, answers: loadAssistantAnswers(), quantities, scope, cost, total, reviewNote });
    clearProjectDraft();
    setStatus("sent");
    router.push("/booklets");
  }

  return <div className="new-booklet-page review-page">
    <div className="scope-role-line"><i/><strong>دورك:</strong><span>راجع ناتج التوليد والفحوصات قبل إرسال الكراسة.</span></div>
    <WizardStepper currentStep={8}/>
    <div className="review-layout"><div className="review-main"><section className="booklet-summary"><h1>الملخص التنفيذي للكراسة</h1><div><article><span>البنود</span><strong>{quantities.length}</strong></article><article><span>أقسام نطاق العمل</span><strong>{scope.sections.length}</strong></article><article><span>التكلفة التقديرية</span><strong>{money.format(total)} ريال</strong></article><article><span>حالة الكراسة</span><strong>{ready ? "جاهزة" : "تحتاج استكمال"}</strong></article></div></section><section className="impact-panel">
        <h2>{ready ? "جاهزة للإرسال" : "تحتاج استكمالًا"} • اجتازت {checks.length - gaps.length} من {checks.length} فحوصات</h2>
        <progress aria-label="اكتمال الفحوصات" max={checks.length} value={checks.length - gaps.length}/>
        {gaps.map(row => <Link className="fix-link" key={row.action} href={`/new-booklet/${row.path}`}>{row.action} ←</Link>)}
        {!!scope.warnings.length && <p>تنبيهات نطاق العمل للمراجعة ({scope.warnings.length})</p>}
      </section><section className="local-content-note"><h2>ملاحظات الاعتماد</h2><p>تُعرض الملاحظات على فريق PMO والمشتريات مع بيانات المشروع والأقسام المولدة.</p><textarea aria-label="ملاحظات الاعتماد" placeholder="أضف أي ملاحظات أو مبررات مطلوبة قبل الإرسال…" value={reviewNote} onChange={(event) => setReviewNote(event.target.value)}/></section></div><aside className="preflight-card"><h2>فحص الكراسة قبل الإرسال</h2><ul>{checks.map((row) => <li className={row.ok ? "ok" : "warning"} key={row.text}><span>{row.ok ? "✓" : "!"}</span>{row.ok ? row.text : row.action}</li>)}</ul>{scope.warnings.map((item) => <p className="cost-warning" key={item}><strong>!</strong>{item}</p>)}</aside></div>
    {status !== "idle" && <p className={`submission-feedback ${status}`}>{status === "draft" ? "تم حفظ الكراسة كمسودة." : "تم إرسال الكراسة إلى PMO بنجاح."}</p>}
    <div className="review-actions"><button className="button send-button" disabled={!ready} onClick={submit} type="button">{ready ? "إرسال إلى PMO" : "استكمل البيانات قبل الإرسال"}</button><button className="button button-secondary" onClick={() => setStatus("draft")} type="button">حفظ كمسودة</button><Link className="button button-secondary" href="/new-booklet/booklet">رجوع</Link></div>
  </div>;
}
