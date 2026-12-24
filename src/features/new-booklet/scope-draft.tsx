"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { isImportedBooklet, loadAssistantAnswers, loadProjectDraft } from "./booklet-draft";
import { QuantityItem } from "./quantity-data";
import { ScopeResult, ScopeSection } from "./scope-data";
import { WizardStepper } from "./wizard-stepper";

const SCOPE_KEY = "wesaq:new-booklet-scope";
export function ScopeDraft() {
  const [result, setResult] = useState<ScopeResult>({ sections: [], checks: [], warnings: [], mode: "rules" });
  const [loading, setLoading] = useState(true); const [message, setMessage] = useState("");
  const [imported, setImported] = useState(false);
  async function generate(force = false) {
    setLoading(true); setMessage("");
    try {
      const saved = !force && localStorage.getItem(SCOPE_KEY); if (saved) { setResult(JSON.parse(saved)); setLoading(false); return; }
      const quantities = JSON.parse(localStorage.getItem("wesaq:new-booklet-quantities") || "[]") as QuantityItem[];
      const response = await fetch("/api/ai/scope", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ project: loadProjectDraft(), answers: loadAssistantAnswers(), quantities }) });
      const data = await response.json() as ScopeResult; setResult(data); localStorage.setItem(SCOPE_KEY, JSON.stringify(data)); setMessage(data.note || "تمت صياغة النطاق من بيانات المشروع وجدول الكميات المعتمد.");
    } catch { setMessage("تعذر إنشاء نطاق العمل. حاول مرة أخرى."); } finally { setLoading(false); }
  }
  useEffect(() => { setImported(isImportedBooklet()); void generate(); }, []);
  function persist(next: ScopeResult) { setResult(next); localStorage.setItem(SCOPE_KEY, JSON.stringify(next)); }
  function edit(id: string, content: string) { persist({ ...result, sections: result.sections.map((row) => row.id === id ? { ...row, content, status: "ready" } : row) }); }
  function remove(id: string) { if (confirm("هل تريد حذف هذا القسم؟")) persist({ ...result, sections: result.sections.filter((row) => row.id !== id) }); }
  function add() { const row: ScopeSection = { id: crypto.randomUUID(), title: "قسم جديد", content: "", status: "needs-review" }; persist({ ...result, sections: [...result.sections, row] }); }
  return <div className="new-booklet-page figma-scope-draft">
    <div className="scope-role-line"><i/><strong>دورك:</strong><span>راجع مسودة نطاق العمل، وعدّل أو احذف أي قسم قبل الاعتماد.</span></div>
    <WizardStepper currentStep={4}/>{message && <div className="quantity-ai-notice">✦ {message}</div>}
    <div className="figma-scope-layout">
      <article className="figma-scope-document"><header><h1>نطاق العمل المفصل</h1><span>مسودة من بيانات الكراسة · قابلة للتعديل</span></header>
        {loading ? <div className="quantity-loading">جارٍ تحليل المشروع وجدول الكميات وصياغة النطاق…</div> : result.sections.map((row, index) => <section key={row.id} className={row.status === "needs-review" ? "scope-needs-review" : ""}><div className="scope-section-heading"><h2>{index + 1}. {row.title}</h2><div><span>{row.status === "ready" ? "مكتمل" : "يحتاج مراجعة"}</span><button type="button" onClick={() => remove(row.id)}>حذف</button></div></div><textarea value={row.content} onChange={(event) => edit(row.id, event.target.value)} aria-label={row.title}/></section>)}
        {!loading && imported && !result.sections.length && <p>لم يُستخرج نطاق عمل من الكراسة السابقة. أضف نطاق المشروع هنا.</p>}
        {!loading && <button className="button button-secondary scope-add-section" onClick={add} type="button">+ إضافة قسم</button>}
      </article>
      <aside className="figma-writing-tools"><h2>فحص المسودة</h2><ul>{result.checks.map((item) => <li key={item}>✓ {item}</li>)}{result.warnings.map((item) => <li className="warn" key={item}>! {item}</li>)}</ul>{!imported && <button type="button" onClick={() => void generate(true)}>إعادة بناء النطاق من البيانات</button>}<p>{imported ? "راجع نطاق العمل المستورد وعدّله حسب احتياج المشروع الجديد." : "تمت مواءمة الأقسام مع نموذج الكراسة: نطاق المشروع، برنامج العمل، الموقع، التدريب، جدول الكميات، المواصفات، الجودة والسلامة."}</p></aside>
    </div>
    <div className="form-actions"><Link className="button button-primary" href="/new-booklet/library">متابعة إلى مكتبة البنود</Link><Link className="button button-secondary" href="/new-booklet/quantities">رجوع</Link></div>
  </div>;
}
