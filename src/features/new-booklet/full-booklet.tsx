"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { emptyProjectDraft, loadProjectDraft, ProjectDraft } from "./booklet-draft";
import { CostResult } from "./cost-data";
import { QuantityItem } from "./quantity-data";
import { ScopeResult } from "./scope-data";
import { WizardStepper } from "./wizard-stepper";

const bookletSections = [
  ["١", "المقدمة والتعريفات", "تعبّأ آليًا", "auto"], ["٢", "الأحكام العامة", "تعبّأ آليًا", "auto"], ["٣", "إعداد العروض", "تعبّأ آليًا", "auto"], ["٤", "تقديم العروض", "تعبّأ آليًا", "auto"], ["٥", "تقييم العروض", "يحتاج إدخالك", "input"], ["٦", "متطلبات التعاقد", "تعبّأ آليًا", "auto"], ["٧", "نطاق العمل المفصل", "صاغه المساعد", "ai"], ["٨", "المواصفات الفنية", "صاغه المساعد", "ai"], ["٩", "متطلبات المحتوى المحلي", "تكمله إدارة المنافسات", "neutral"], ["١٠", "الشروط الخاصة", "صاغه المساعد", "ai"], ["١١", "جدول الكميات", "تعبّأ من البنود", "auto"], ["١٢", "الملاحق", "تكمله إدارة المنافسات", "neutral"],
] as const;

export function FullBooklet() {
  const [project, setProject] = useState<ProjectDraft>(emptyProjectDraft);
  const [scope, setScope] = useState<ScopeResult>({ sections: [], checks: [], warnings: [], mode: "rules" });
  const [quantities, setQuantities] = useState<QuantityItem[]>([]);
  const [cost, setCost] = useState<CostResult>({ items: [], mode: "manual" });
  const [active, setActive] = useState(6);

  useEffect(() => {
    setProject(loadProjectDraft());
    try { setScope(JSON.parse(localStorage.getItem("wesaq:new-booklet-scope") || "{}") as ScopeResult); } catch { /* empty preview */ }
    try { setQuantities(JSON.parse(localStorage.getItem("wesaq:new-booklet-quantities") || "[]") as QuantityItem[]); } catch { /* empty preview */ }
    try { setCost(JSON.parse(localStorage.getItem("wesaq:new-booklet-cost") || '{"items":[],"mode":"manual"}') as CostResult); } catch { /* empty preview */ }
  }, []);

  function download(filename: string, type: string, body: string) {
    const url = URL.createObjectURL(new Blob(["\ufeff", body], { type }));
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = filename; anchor.click(); URL.revokeObjectURL(url);
  }
  function exportCsv() {
    const rows = [["الرقم", "البند", "الكود الإلزامي", "الكمية", "الوحدة"], ...quantities.map((item, index) => [String(index + 1), item.item, item.mandatoryCode || "غير مدرج", item.quantity, item.unit])];
    download("جدول-الكميات.csv", "text/csv;charset=utf-8", rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n"));
  }
  function exportWord() {
    const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const sections = scope.sections?.map((section) => `<h2>${escape(section.title)}</h2><p>${escape(section.content)}</p>`).join("") || "";
    download("كراسة-الشروط.doc", "application/msword", `<html dir="rtl"><meta charset="utf-8"><body><h1>${escape(project.projectName || "كراسة الشروط والمواصفات")}</h1><p>${escape(project.needDescription)}</p>${sections}</body></html>`);
  }

  const selected = bookletSections[active];
  const total = cost.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  return <div className="new-booklet-page full-booklet-page">
    <div className="scope-role-line"><i/><strong>دورك:</strong><span>راجع أقسام الكراسة. متطلبات المحتوى المحلي والملاحق يكملها موظف المنافسات ولا تُعرض لك كآليات.</span></div>
    <WizardStepper currentStep={7}/>
    <div className="full-booklet-layout">
      <aside className="booklet-sections"><header><h1>أقسام الكراسة</h1><p>12 قسمًا مبنية من بيانات المشروع والنطاق والبنود</p><div><span>{bookletSections.length} قسمًا</span><span className="ready">{bookletSections.filter((section) => section[3] !== "input").length} جاهزة للمراجعة</span><span className="needs">1 يحتاج إدخالك</span></div></header>{bookletSections.map(([number,title,label,tone], index) => <button className={`booklet-section-row ${index === active ? "active" : ""}`} key={number} onClick={() => setActive(index)} type="button"><div><span>{number}</span><strong>{title}</strong></div><small className={tone}>{tone === "ai" ? "✦ " : ""}{label}</small></button>)}<h3>تصدير</h3><div className="download-row"><button onClick={exportWord} type="button">Word</button><button className="pdf" onClick={() => window.print()} type="button">طباعة / PDF</button><button className="excel" onClick={exportCsv} type="button">Excel الكميات</button></div></aside>
      <section className="booklet-preview"><header><h2>معاينة: {selected[1]}</h2><span>القسم {active + 1} من 12</span></header><article><div className="paper-meta"><span>كراسة الشروط والمواصفات · {project.contractType}</span><b>{project.epmosProjectId || "مسودة"}</b></div><div className="paper-divider"/><h1>القسم {selected[0]}: {selected[1]}</h1><div className="paper-ai-badge">{selected[2]} · راجعه قبل الإرسال</div><DynamicSection active={active} project={project} quantities={quantities} scope={scope} total={total}/><span className="paper-end">—</span></article></section>
    </div>
    <div className="form-actions"><Link className="button button-primary" href="/new-booklet/review">متابعة إلى المراجعة والإرسال</Link><Link className="button button-secondary" href="/new-booklet/cost">رجوع</Link></div>
  </div>;
}

function DynamicSection({ active, project, quantities, scope, total }: { active: number; project: ProjectDraft; quantities: QuantityItem[]; scope: ScopeResult; total: number }) {
  if (active === 6) return <>{scope.sections?.map((section, index) => <section key={section.id}><h2>٧.{index + 1} {section.title}</h2><p>{section.content}</p></section>)}</>;
  if (active === 7) return <table><thead><tr><th>البند</th><th>المواصفات</th></tr></thead><tbody>{quantities.map((item) => <tr key={item.id}><td>{item.item}</td><td>{item.specifications || "تحتاج استكمال المختص"}</td></tr>)}</tbody></table>;
  if (active === 8 || active === 11) return <p>يُستكمل هذا القسم بواسطة إدارة المنافسات والمشتريات وفق نوع العقد والقيمة والبنود الإلزامية. لا تظهر آليات المحتوى المحلي لمدير المشروع.</p>;
  if (active === 10) return <table><thead><tr><th>#</th><th>البند</th><th>الكمية</th><th>الوحدة</th><th>حالة القائمة</th></tr></thead><tbody>{quantities.map((item, index) => <tr key={item.id}><td>{index + 1}</td><td>{item.item}</td><td>{item.quantity}</td><td>{item.unit}</td><td>{item.mandatoryStatus === "listed" ? "منتج وطني إلزامي" : "غير مدرج"}</td></tr>)}</tbody></table>;
  if (active === 9) return <><h2>الشروط الخاصة بالمشروع</h2><p>{project.specialistNotes || "لا توجد شروط خاصة مدخلة حتى الآن."}</p></>;
  return <><h2>{project.projectName || "اسم المشروع غير محدد"}</h2><p>{project.needDescription || "يحتاج مدير المشروع إلى استكمال وصف الاحتياج."}</p><dl><div><dt>نوع العقد</dt><dd>{project.contractType}</dd></div><div><dt>القيمة التقديرية</dt><dd>{new Intl.NumberFormat("ar-SA").format(total)} ريال</dd></div><div><dt>المدة والموقع</dt><dd>{project.duration || "غير محددة"} · {project.location || "غير محدد"}</dd></div></dl></>;
}
