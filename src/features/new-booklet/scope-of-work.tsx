"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { WizardStepper } from "./wizard-stepper";
import { CLAUSES_KEY, SCOPE_KEY, emptyProjectDraft, isImportedBooklet, loadProjectDraft, ProjectDraft } from "./booklet-draft";
import { SuggestionPreview } from "./suggestion-preview";
import type { ScopeResult } from "./scope-data";

type Clause = { id: number; title: string; text: string; category: string; status: "auto" | "input" | "ai"; essential?: boolean; suggested?: boolean; scopeId?: string; revisions?: string[] };

const library: Clause[] = [
  { id: 1, title: "وصف المشروع", category: "عام", status: "auto", essential: true, text: "توريد وتركيب وتشغيل تجهيزات قاعة تدريب متكاملة ومركز عمليات مصغّر وفق المواصفات وجداول الكميات المعتمدة." },
  { id: 2, title: "التوريد والتركيب", category: "التنفيذ", status: "auto", essential: true, text: "يلتزم المتعاقد بتوريد جميع البنود وتركيبها في المواقع التي تحددها الجهة وربطها بالأنظمة القائمة." },
  { id: 3, title: "الاختبار والتشغيل", category: "التنفيذ", status: "input", essential: true, text: "إجراء اختبارات التشغيل والتحقق من سلامة التكامل وتوثيق النتائج قبل الاستلام الابتدائي." },
  { id: 4, title: "التدريب ونقل المعرفة", category: "التدريب", status: "ai", suggested: true, text: "تدريب المستخدمين والفنيين على تشغيل التجهيزات وصيانتها الأولية وتقديم المواد التدريبية باللغة العربية." },
  { id: 5, title: "الضمان والدعم الفني", category: "الدعم", status: "ai", essential: true, text: "تقديم ضمان شامل لمدة سنتين يشمل قطع الغيار والصيانة الوقائية والدعم الفني خلال ساعات العمل." },
  { id: 6, title: "خطة إدارة المشروع", category: "الإدارة", status: "auto", suggested: true, text: "إعداد خطة تفصيلية للتنفيذ تتضمن الجدول الزمني والموارد والمخاطر وآلية رفع التقارير الدورية." },
  { id: 7, title: "معايير القبول", category: "الجودة", status: "ai", suggested: true, text: "يعد البند مقبولًا بعد اجتياز اختبارات التشغيل والتكامل وتسليم الوثائق الفنية دون ملاحظات جوهرية." },
  { id: 8, title: "متطلبات السلامة", category: "الجودة", status: "input", text: "الالتزام بمتطلبات الأمن والسلامة المعتمدة لدى الجهة أثناء جميع أعمال التوريد والتركيب والتشغيل." },
  { id: 9, title: "الغرامات والجزاءات", category: "الشروط", status: "input", essential: true, text: "تطبق الغرامات والجزاءات وفق العقد ونموذج المنافسة والأنظمة واللوائح ذات العلاقة، وبعد توثيق حالة الإخلال وإشعار المتعاقد." },
  { id: 10, title: "الضمان النهائي", category: "الضمانات", status: "input", essential: true, text: "يقدم المتعاقد الضمان النهائي بالنسبة والمدة المحددتين في وثائق المنافسة، وفق نظام المنافسات والمشتريات الحكومية ولائحته التنفيذية." },
  { id: 11, title: "شروط وآلية الدفع", category: "المدفوعات", status: "input", essential: true, text: "تستحق الدفعات بعد اعتماد المخرجات أو الكميات المنفذة وتقديم المستندات النظامية، وفق جدول الدفعات المعتمد في العقد." },
  { id: 12, title: "الاستلام الابتدائي والنهائي", category: "الاستلام", status: "auto", essential: true, text: "يتم الاستلام الابتدائي بعد فحص الأعمال والمخرجات، والاستلام النهائي بعد معالجة الملاحظات وانقضاء مدة الضمان متى كانت مطلوبة." },
  { id: 13, title: "التأمين والمسؤولية", category: "الشروط", status: "input", text: "يلتزم المتعاقد بالتأمينات النظامية وتحمل مسؤولية موظفيه ومعداته والأضرار الناتجة عن التنفيذ وفق وثائق العقد." },
  { id: 14, title: "التقارير والفوترة", category: "المدفوعات", status: "auto", text: "تربط الفواتير بالتقارير ومحاضر الاستلام ونسب الإنجاز المعتمدة، ولا تعتمد أي مطالبة غير مؤيدة بالمستندات المطلوبة." },
];

export function ScopeOfWork() {
  const [selected, setSelected] = useState<Clause[]>(library.slice(0, 3));
  const [project,setProject]=useState<ProjectDraft>(emptyProjectDraft);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [specialTerms, setSpecialTerms] = useState("");
  const [imported, setImported] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [proposed, setProposed] = useState<{ clause: Clause; after: string } | null>(null);
  const selectedIds = new Set(selected.map((clause) => clause.id));
  const filteredLibrary = useMemo(() => library.filter((clause) => `${clause.title} ${clause.category} ${clause.text}`.includes(search.trim())), [search]);

  useEffect(() => {
    const currentProject=loadProjectDraft();setProject(currentProject);
    const wasImported = isImportedBooklet();
    setImported(wasImported);
    try {
      const saved = JSON.parse(localStorage.getItem(CLAUSES_KEY) || "[]") as Clause[];
      if (wasImported) {
        const scope = JSON.parse(localStorage.getItem(SCOPE_KEY) || '{"sections":[]}') as ScopeResult;
        setSelected(scope.sections.map((section, index) => {
          const prior = saved.find((clause) => clause.scopeId === section.id);
          return { ...prior, id: prior?.id ?? -index - 1, scopeId: section.id, title: section.title, text: section.content, category: prior?.category ?? "نطاق العمل", status: prior?.status ?? "input" };
        }));
      } else if (saved.length) setSelected(saved);
      else setSelected(library.slice(0,3).map((clause)=>clause.id===1?{...clause,text:currentProject.needDescription||"يُحدد وصف المشروع من بيانات الكراسة المعتمدة."}:clause));
    } catch { if (wasImported) setSelected([]); }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(CLAUSES_KEY, JSON.stringify(selected));
    if (imported) {
      const scope = JSON.parse(localStorage.getItem(SCOPE_KEY) || '{"sections":[],"checks":[],"warnings":[],"mode":"rules"}') as ScopeResult;
      const sections = selected.map((clause) => ({
        id: clause.scopeId ?? `library-${clause.id}`, title: clause.title, content: clause.text,
        status: clause.text.trim() ? "ready" : "needs-review",
      }));
      localStorage.setItem(SCOPE_KEY, JSON.stringify({ ...scope, sections }));
    }
  }, [selected, loaded, imported]);

  function addClause(clause: Clause) {
    if (selectedIds.has(clause.id)) return;
    if (imported) setProposed({ clause: { ...clause, scopeId: `library-${clause.id}`, text: "" }, after: clause.text });
    else setSelected((current) => [...current, clause]);
  }
  function removeClause(clause: Clause) {
    setSelected((current) => current.filter((item) => item.id !== clause.id));
    setNotice(clause.essential ? `تنبيه: «${clause.title}» بند أساسي وقد يؤثر حذفه على اكتمال نطاق العمل.` : "تم حذف البند من الكراسة.");
  }
  function addSuggestions() {
    const suggestions = library.filter((clause) => clause.suggested && !selectedIds.has(clause.id));
    setSelected((current) => [...current, ...suggestions]);
    setNotice(suggestions.length ? `أضاف المساعد ${suggestions.length} بنود مناسبة إلى الكراسة.` : "كل اقتراحات المساعد مضافة بالفعل.");
  }
  async function rewrite(clause: Clause) {
    setNotice("جارٍ إعادة الصياغة مع الحفاظ على المعنى والالتزامات الأصلية…");
    try {
      const response = await fetch("/api/ai/rephrase", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: clause.title, text: clause.text }) });
      const result = await response.json() as { text?: string; mode?: "ai" | "rules"; note?: string };
      if (!response.ok || !result.text) throw new Error();
      if (imported) {
        setProposed({ clause, after: result.text });
        setNotice("");
      } else {
        setSelected((current) => current.map((item) => item.id === clause.id ? { ...item, text: result.text || item.text } : item));
        setNotice(result.note || "أعاد المساعد صياغة البند. راجعه قبل الحفظ.");
      }
    } catch { setNotice("تعذر الاتصال بخدمة إعادة الصياغة. لم يتغير النص الأصلي."); }
  }
  function editClause(id: number, text: string) { setSelected((current) => current.map((clause) => clause.id === id ? { ...clause, text } : clause)); }

  function acceptClause() {
    if (!proposed?.after.trim()) return;
    const { clause, after } = proposed;
    const revised = { ...clause, text: after.trim(), revisions: [...(clause.revisions ?? []), clause.text] };
    setSelected((current) => current.some((item) => item.id === clause.id)
      ? current.map((item) => item.id === clause.id ? revised : item) : [...current, revised]);
    setProposed(null);
  }

  function undoClause(clause: Clause) {
    const previous = clause.revisions?.at(-1);
    if (previous === undefined) return;
    setSelected((current) => previous === ""
      ? current.filter((item) => item.id !== clause.id)
      : current.map((item) => item.id === clause.id ? { ...item, text: previous, revisions: clause.revisions?.slice(0, -1) } : item));
  }

  return (
    <div className="new-booklet-page scope-builder-page">
      <div className="scope-role-line"><i/> <strong>دورك:</strong><span>اختر البنود المناسبة، وراجع صياغة نطاق العمل قبل المتابعة.</span></div>
      <WizardStepper currentStep={5} />
      {proposed && <SuggestionPreview title={proposed.clause.title} before={proposed.clause.text || "بند جديد"} after={proposed.after} onEdit={(after) => setProposed({ ...proposed, after })} onAccept={acceptClause} onDiscard={() => setProposed(null)} />}
      {notice && <div className={`scope-notice ${notice.startsWith("تنبيه") ? "warning" : "success"}`}><span>{notice.startsWith("تنبيه") ? "!" : "✓"}</span><p>{notice}</p><button type="button" onClick={() => setNotice("")} aria-label="إغلاق">×</button></div>}
      <div className="clause-workspace">
        <aside className="clause-library">
          <header><div><h2>مكتبة البنود</h2><p>حسب نموذج كراسة الشروط والمواصفات المعتمد</p></div></header>
          <div className="library-stats"><span>{library.length} بند</span><span className="ready">{selected.length} مضاف</span><span className="suggested">3 مقترحة</span></div>
          <input className="library-search" aria-label="البحث في مكتبة البنود" onChange={(event) => setSearch(event.target.value)} placeholder="ابحث في عنوان البند أو نصه…" value={search} />
          {!imported && <div className="compact-ai-suggestion"><div><span>✦</span><p><strong>اقتراحات المساعد</strong><small>3 بنود مناسبة لبيانات مشروعك</small></p></div><button type="button" onClick={addSuggestions}>إضافة الكل</button></div>}
          <div className="library-list">
            {filteredLibrary.map((clause, index) => <article className={`library-clause ${selectedIds.has(clause.id) ? "is-added" : ""}`} key={clause.id}><div className="library-clause-main"><span className="clause-number">{index + 1}</span><div><h3>{clause.title}</h3><small>{clause.category}{clause.essential ? " · بند أساسي" : ""}</small></div></div><div className="library-clause-actions"><span className={`figma-status ${clause.status}`}>{clause.status === "auto" ? "تعبّأ آليًا" : clause.status === "input" ? "يحتاج إدخالك" : "✦ صاغه المساعد"}</span><button type="button" disabled={selectedIds.has(clause.id)} onClick={() => addClause(clause)}>{selectedIds.has(clause.id) ? "✓" : "+"}</button></div></article>)}
          </div>
        </aside>
        <section className="booklet-clauses">
          <header><h2>معاينة: نطاق العمل المفصل</h2><span>صفحة 18 من 40</span></header>
          <div className="scope-paper">
          <div className="paper-meta"><span>كراسة الشروط والمواصفات · {project.contractType}</span><b>{project.projectName||"مسودة كراسة جديدة"}</b></div>
            <div className="paper-divider"/>
            <h1>القسم السابع: نطاق العمل المفصل</h1>
            <div className="paper-ai-badge">مسودة مبنية من بيانات الكراسة · راجعها</div>
            <div className="selected-clauses">
              {selected.map((clause, index) => <article className="selected-clause" key={clause.id}><div className="selected-clause-title"><div><h3>٧.{index + 1} {clause.title}</h3></div><div className="clause-actions"><button disabled={Boolean(proposed)} type="button" onClick={() => void rewrite(clause)}>✦ إعادة صياغة</button><button disabled={Boolean(proposed)} className="delete" type="button" onClick={() => removeClause(clause)}>حذف</button></div></div><textarea disabled={Boolean(proposed)} value={clause.text} onChange={(event) => editClause(clause.id, event.target.value)} aria-label={`صياغة بند ${clause.title}`} />{Boolean(clause.revisions?.length) && <div className="clause-actions"><span className="imported-price">✎ عُدّل</span><button disabled={Boolean(proposed)} type="button" onClick={() => undoClause(clause)}>تراجع</button></div>}</article>)}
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
