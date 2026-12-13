"use client";

import Link from "next/link";
import { useState } from "react";
import { WizardStepper } from "./wizard-stepper";

type Clause = { id: number; title: string; text: string; category: string; status: "auto" | "input" | "ai"; essential?: boolean; suggested?: boolean };

const library: Clause[] = [
  { id: 1, title: "وصف المشروع", category: "عام", status: "auto", essential: true, text: "توريد وتركيب وتشغيل تجهيزات قاعة تدريب متكاملة ومركز عمليات مصغّر وفق المواصفات وجداول الكميات المعتمدة." },
  { id: 2, title: "التوريد والتركيب", category: "التنفيذ", status: "auto", essential: true, text: "يلتزم المتعاقد بتوريد جميع البنود وتركيبها في المواقع التي تحددها الجهة وربطها بالأنظمة القائمة." },
  { id: 3, title: "الاختبار والتشغيل", category: "التنفيذ", status: "input", essential: true, text: "إجراء اختبارات التشغيل والتحقق من سلامة التكامل وتوثيق النتائج قبل الاستلام الابتدائي." },
  { id: 4, title: "التدريب ونقل المعرفة", category: "التدريب", status: "ai", suggested: true, text: "تدريب المستخدمين والفنيين على تشغيل التجهيزات وصيانتها الأولية وتقديم المواد التدريبية باللغة العربية." },
  { id: 5, title: "الضمان والدعم الفني", category: "الدعم", status: "ai", essential: true, text: "تقديم ضمان شامل لمدة سنتين يشمل قطع الغيار والصيانة الوقائية والدعم الفني خلال ساعات العمل." },
  { id: 6, title: "خطة إدارة المشروع", category: "الإدارة", status: "auto", suggested: true, text: "إعداد خطة تفصيلية للتنفيذ تتضمن الجدول الزمني والموارد والمخاطر وآلية رفع التقارير الدورية." },
  { id: 7, title: "معايير القبول", category: "الجودة", status: "ai", suggested: true, text: "يعد البند مقبولًا بعد اجتياز اختبارات التشغيل والتكامل وتسليم الوثائق الفنية دون ملاحظات جوهرية." },
  { id: 8, title: "متطلبات السلامة", category: "الجودة", status: "input", text: "الالتزام بمتطلبات الأمن والسلامة المعتمدة لدى الجهة أثناء جميع أعمال التوريد والتركيب والتشغيل." },
];

export function ScopeOfWork() {
  const [selected, setSelected] = useState<Clause[]>(library.slice(0, 3));
  const [notice, setNotice] = useState("");
  const [specialTerms, setSpecialTerms] = useState("يلتزم المتعاقد بالتنسيق المسبق مع إدارة تقنية المعلومات قبل أي توقف مخطط للخدمات.");
  const selectedIds = new Set(selected.map((clause) => clause.id));

  function addClause(clause: Clause) { if (!selectedIds.has(clause.id)) setSelected((current) => [...current, clause]); }
  function removeClause(clause: Clause) {
    setSelected((current) => current.filter((item) => item.id !== clause.id));
    setNotice(clause.essential ? `تنبيه: «${clause.title}» بند أساسي وقد يؤثر حذفه على اكتمال نطاق العمل.` : "تم حذف البند من الكراسة.");
  }
  function addSuggestions() {
    const suggestions = library.filter((clause) => clause.suggested && !selectedIds.has(clause.id));
    setSelected((current) => [...current, ...suggestions]);
    setNotice(suggestions.length ? `أضاف المساعد ${suggestions.length} بنود مناسبة إلى الكراسة.` : "كل اقتراحات المساعد مضافة بالفعل.");
  }
  function rewrite(id: number) {
    setSelected((current) => current.map((clause) => clause.id === id ? { ...clause, text: `يلتزم المتعاقد بتنفيذ «${clause.title}» وفق أفضل الممارسات والمتطلبات المعتمدة لدى الجهة، مع توثيق الأعمال واعتمادها قبل التسليم.` } : clause));
    setNotice("أعاد المساعد صياغة البند. يمكنك تعديله مباشرة قبل الحفظ.");
  }
  function editClause(id: number, text: string) { setSelected((current) => current.map((clause) => clause.id === id ? { ...clause, text } : clause)); }

  return (
    <div className="new-booklet-page scope-builder-page">
      <div className="scope-role-line"><i/> <strong>دورك:</strong><span>اختر البنود المناسبة، وراجع صياغة نطاق العمل قبل المتابعة.</span></div>
      <WizardStepper currentStep={4} />
      {notice && <div className={`scope-notice ${notice.startsWith("تنبيه") ? "warning" : "success"}`}><span>{notice.startsWith("تنبيه") ? "!" : "✓"}</span><p>{notice}</p><button type="button" onClick={() => setNotice("")} aria-label="إغلاق">×</button></div>}
      <div className="clause-workspace">
        <aside className="clause-library">
          <header><div><h2>مكتبة البنود</h2><p>حسب نموذج كراسة الشروط والمواصفات المعتمد</p></div></header>
          <div className="library-stats"><span>{library.length} بند</span><span className="ready">{selected.length} مضاف</span><span className="suggested">3 مقترحة</span></div>
          <div className="compact-ai-suggestion"><div><span>✦</span><p><strong>اقتراحات المساعد</strong><small>3 بنود مناسبة لبيانات مشروعك</small></p></div><button type="button" onClick={addSuggestions}>إضافة الكل</button></div>
          <div className="library-list">
            {library.map((clause, index) => <article className={`library-clause ${selectedIds.has(clause.id) ? "is-added" : ""}`} key={clause.id}><div className="library-clause-main"><span className="clause-number">{index + 1}</span><div><h3>{clause.title}</h3><small>{clause.category}{clause.essential ? " · بند أساسي" : ""}</small></div></div><div className="library-clause-actions"><span className={`figma-status ${clause.status}`}>{clause.status === "auto" ? "تعبّأ آليًا" : clause.status === "input" ? "يحتاج إدخالك" : "✦ صاغه المساعد"}</span><button type="button" disabled={selectedIds.has(clause.id)} onClick={() => addClause(clause)}>{selectedIds.has(clause.id) ? "✓" : "+"}</button></div></article>)}
          </div>
        </aside>
        <section className="booklet-clauses">
          <header><h2>معاينة: نطاق العمل المفصل</h2><span>صفحة 18 من 40</span></header>
          <div className="scope-paper">
            <div className="paper-meta"><span>كراسة الشروط والمواصفات · توريد</span><b>SIM-2027-031</b></div>
            <div className="paper-divider"/>
            <h1>القسم السابع: نطاق العمل المفصل</h1>
            <div className="paper-ai-badge">✦ صاغه المساعد من إجاباتك · راجعه</div>
            <div className="selected-clauses">
              {selected.map((clause, index) => <article className="selected-clause" key={clause.id}><div className="selected-clause-title"><div><h3>٧.{index + 1} {clause.title}</h3></div><div className="clause-actions"><button type="button" onClick={() => rewrite(clause.id)}>✦ إعادة صياغة</button><button className="delete" type="button" onClick={() => removeClause(clause)}>حذف</button></div></div><textarea value={clause.text} onChange={(event) => editClause(clause.id, event.target.value)} aria-label={`صياغة بند ${clause.title}`} /></article>)}
              {!selected.length && <div className="empty-booklet"><strong>الكراسة فارغة</strong><p>ابدأ بإضافة بنود من المكتبة.</p></div>}
            </div>
            <label className="special-terms"><span>٧.{selected.length + 1} شروط خاصة بالمشروع <small>اختياري</small></span><textarea value={specialTerms} onChange={(event) => setSpecialTerms(event.target.value)} placeholder="اكتب أي شروط أو متطلبات خاصة بهذا المشروع..."/></label>
            <span className="paper-end">—</span>
          </div>
        </section>
      </div>
      <div className="form-actions scope-builder-actions"><Link className="button button-primary" href="/new-booklet/cost">متابعة إلى التكلفة التقديرية</Link><Link className="button button-secondary" href="/new-booklet/scope">رجوع</Link></div>
    </div>
  );
}
