"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { hasCurrentDraft, saveImportedDraft } from "./imported-draft";
import { importedProjectLabels, PREVIOUS_BOOKLET_PRICE, type ImportedProject, type OldBookletImport } from "./old-booklet-data";

export function NewBookletStart() {
  const router = useRouter();
  const [upload, setUpload] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<OldBookletImport | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasDraft, setHasDraft] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => setHasDraft(hasCurrentDraft()), []);

  async function analyze() {
    if (!file || loading) return;
    setLoading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch("/api/new-booklet/import", { method: "POST", body: form });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload) throw new Error(payload?.error || "تعذر قراءة الكراسة. تحقق من الملف وأعد المحاولة.");
      setResult(payload as OldBookletImport);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر رفع الكراسة.");
    } finally {
      setLoading(false);
    }
  }

  function continueToDraft() {
    if (!result) return;
    if (hasCurrentDraft() && !window.confirm("سيحلّ محتوى الكراسة المستوردة محل المسودة الحالية على هذا الجهاز. هل تريد المتابعة؟")) return;
    try {
      saveImportedDraft(result);
      router.push("/new-booklet/details");
    } catch {
      setError("تعذر حفظ المسودة على هذا الجهاز. تحقق من المساحة المتاحة وحاول مرة أخرى.");
    }
  }

  if (!upload) return <div className="new-booklet-page">
    <section className="upload-card booklet-start">
      <h1>كيف تبدأ الكراسة؟</h1>
      <div className="booklet-start-options">
        <div><h2>كراسة سابقة</h2><p>استورد البيانات وراجعها في مسودة جديدة.</p><button className="button button-primary" onClick={() => setUpload(true)} type="button">ارفع كراسة قديمة</button></div>
        <div><h2>البيانات اليدوية</h2><p>{hasDraft ? "تُفتح المسودة الحالية لمتابعة تعبئتها." : "أدخل التفاصيل وأكمل الخطوات مع المساعد."}</p><Link className="button button-secondary" href="/new-booklet/details">عبّئها يدوي</Link></div>
      </div>
    </section>
  </div>;

  const keys = Object.keys(importedProjectLabels) as (keyof ImportedProject)[];
  const missing = result ? keys.filter((key) => !result.project[key]).map((key) => importedProjectLabels[key]) : [];
  const pricedCount = result ? Object.keys(result.prices).length : 0;
  return <div className="new-booklet-page">
    {result ? <section className="upload-card booklet-start">
      <h1>ملخص قراءة الكراسة</h1><p>{result.fileName}</p>
      <div className="booklet-start-options">
        <div><h2>قرأنا من كراستك</h2><dl className="booklet-import-data">
          {keys.filter((key) => result.project[key]).map((key) => <div key={key}><dt>{importedProjectLabels[key]}</dt><dd className={key === "estimatedBudget" ? "imported-price" : undefined}>{result.project[key]}{key === "estimatedBudget" && <small>{PREVIOUS_BOOKLET_PRICE}</small>}</dd></div>)}
          {result.previousLocation && <div><dt>موقع التنفيذ</dt><dd>{result.previousLocation}</dd></div>}
          {result.quantities.length > 0 && <div><dt>جدول الكميات</dt><dd>{result.quantities.length} بند · {result.quantities.filter((item) => item.mandatoryStatus === "listed").length} مطابق للقائمة الإلزامية</dd></div>}
          {result.scope.length > 0 && <div><dt>نطاق العمل</dt><dd>تم استخراج النص</dd></div>}
          {pricedCount > 0 && <div><dt>أسعار الوحدات</dt><dd className="imported-price">{pricedCount} بند مسعّر<small>{PREVIOUS_BOOKLET_PRICE}</small></dd></div>}
        </dl></div>
        <div><h2>تحتاج تراجع</h2><ul className="booklet-import-review">
          {missing.map((label) => <li key={label}>استكمل {label}</li>)}
          {!result.quantities.length && <li>أضف بنود جدول الكميات</li>}
          {result.quantities.some((row) => !row.quantity || !row.unit) && <li>استكمل الكمية والوحدة في البنود الناقصة</li>}
          {!result.scope.length && <li>استكمل نطاق العمل</li>}
          {pricedCount < result.quantities.length && <li>استكمل أسعار البنود غير المسعّرة</li>}
          {(pricedCount > 0 || result.project.estimatedBudget) && <li>حدّث الميزانية والأسعار المنقولة حسب معلومات المشروع الجديد</li>}
          <li>{result.previousLocation ? "تأكد من موقع التنفيذ للمشروع الجديد" : "أضف موقع التنفيذ للمشروع الجديد"}</li>
        </ul></div>
      </div>
      <div className="form-actions"><button className="button button-primary" onClick={continueToDraft} type="button">متابعة</button><button className="button button-secondary" onClick={() => { setResult(null); setFile(null); setError(""); }} type="button">اختيار ملف آخر</button></div>
    </section> : <section className="upload-card upload-start">
      <h1>ارفع كراسة قديمة</h1><p>اختر ملف Word أو PDF نصيًا، بحد أقصى 20 ميجابايت.</p>
      <label className="upload-drop"><input aria-label="ملف الكراسة السابقة" type="file" accept=".docx,.pdf" disabled={loading} onChange={(event) => { setFile(event.target.files?.[0] ?? null); setError(""); }} /><strong>{file?.name || "اختر ملف الكراسة"}</strong></label>
      <button className="button button-primary" disabled={!file || loading} onClick={() => void analyze()} type="button">{loading ? "جارٍ قراءة الكراسة…" : "رفع وقراءة الكراسة"}</button>
      <button className="button button-secondary" disabled={loading} onClick={() => { setUpload(false); setFile(null); setError(""); }} type="button">رجوع</button>
    </section>}
    {error && <p className="upload-error" role="alert">{error}</p>}
  </div>;
}
