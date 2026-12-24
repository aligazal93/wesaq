"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { clearProjectDraft, ContractType, emptyProjectDraft, invalidateGeneratedDraft, loadProjectDraft, ProjectDraft, saveProjectDraft } from "./booklet-draft";
import { loadImportDetails, type ImportDetails } from "./imported-draft";
import { PREVIOUS_BOOKLET_PRICE } from "./old-booklet-data";
import { WizardStepper } from "./wizard-stepper";

const contractTypes: ContractType[] = ["توريد", "خدمات", "أعمال"];
const departments = ["إدارة المشاريع", "إدارة تقنية المعلومات", "إدارة التشغيل", "إدارة المشتريات"];

export function ProjectDetailsForm() {
  const router = useRouter();
  const [draft, setDraft] = useState<ProjectDraft>(emptyProjectDraft);
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState(false);
  const [imported, setImported] = useState<ImportDetails | null>(null);

  useEffect(() => { setDraft(loadProjectDraft()); setImported(loadImportDetails()); setLoaded(true); }, []);

  function update<K extends keyof ProjectDraft>(key: K, value: ProjectDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    invalidateGeneratedDraft();
    setSaved(false);
  }
  function save() { saveProjectDraft(draft); setSaved(true); window.setTimeout(() => setSaved(false), 1800); }
  function continueToQuestions() { saveProjectDraft(draft); router.push("/new-booklet/questions"); }
  function startNewBooklet() {
    const hasData = Object.entries(draft).some(([key, value]) => key !== "contractType" && value.trim());
    if (hasData && !window.confirm("سيتم مسح بيانات المسودة الحالية وبدء كراسة جديدة. هل تريد المتابعة؟")) return;
    clearProjectDraft();
    setDraft(emptyProjectDraft);
    setImported(null);
    setSaved(false);
  }

  if (!loaded) return <div className="new-booklet-page" />;
  const previousBudget = Boolean(imported?.originalBudget && draft.estimatedBudget === imported.originalBudget);

  return (
    <div className="new-booklet-page">
      <WizardStepper currentStep={1} />
      <div className="project-layout">
        <form className="project-form" id="project-details" onSubmit={(event) => { event.preventDefault(); continueToQuestions(); }}>
          <header className="form-heading"><h1>بيانات المشروع</h1><p>اكتب البيانات المتاحة حاليًا، ويمكنك استكمال الباقي في أي وقت.</p></header>
          <div className="fields-row">
            <FormField label="اسم المنافسة"><input value={draft.projectName} onChange={(e) => update("projectName", e.target.value)} placeholder="مثال: تجهيز قاعة التدريب ومركز العمليات" /></FormField>
          </div>
          <div className="fields-row">
            <FormField label="الإدارة الطالبة"><select value={draft.department} onChange={(e) => update("department", e.target.value)}><option value="">اختاري الإدارة</option>{imported && draft.department && !departments.includes(draft.department) && <option>{draft.department}</option>}{departments.map((department) => <option key={department}>{department}</option>)}</select></FormField>
            <FormField label="القطاع"><input value={draft.sector} onChange={(e) => update("sector", e.target.value)} placeholder="مثال: تقنية المعلومات" /></FormField>
          </div>
          <div className="fields-row">
            <FormField label="الميزانية التقديرية (ريال)"><input className={previousBudget ? "imported-price" : undefined} value={draft.estimatedBudget} onChange={(e) => update("estimatedBudget", e.target.value)} inputMode="numeric" placeholder="27,500,000" />{previousBudget && <small className="imported-price">{PREVIOUS_BOOKLET_PRICE}</small>}</FormField>
            <FormField label="مدة التنفيذ"><input value={draft.duration} onChange={(e) => update("duration", e.target.value)} placeholder="6 أشهر" /></FormField>
          </div>
          {imported && !draft.location && imported.previousLocation && <p className="quantity-ai-notice">موقع التنفيذ في الكراسة السابقة: {imported.previousLocation}. أدخل الموقع المناسب للمشروع الجديد.</p>}
          <fieldset className="contract-field"><legend>نوع العقد</legend><div className="segmented-control">{contractTypes.map((type) => <button className={draft.contractType === type ? "selected" : ""} key={type} onClick={() => update("contractType", type)} type="button">{type}</button>)}</div></fieldset>
          <div className="fields-row">
            <FormField label="هل المنافسة مجزأة؟"><select value={draft.isDivisible} onChange={(e) => update("isDivisible", e.target.value as ProjectDraft["isDivisible"])}><option value="">لم يُحدد</option><option>نعم</option><option>لا</option></select></FormField>
            <FormField label="رقم المنافسة في اعتماد"><input value={draft.etimadNumber} onChange={(e) => update("etimadNumber", e.target.value)} placeholder="إن وجد" /></FormField>
          </div>
          <div className="fields-row">
            <FormField label="تاريخ البدء المتوقع"><input type="date" value={draft.expectedStartDate} onChange={(e) => update("expectedStartDate", e.target.value)} /></FormField>
            <FormField label="موقع التنفيذ"><input value={draft.location} onChange={(e) => update("location", e.target.value)} placeholder="مثال: المقر الرئيسي، الرياض" /></FormField>
          </div>
          <fieldset className="epmos-fieldset"><legend>تصنيف المشروع في EPMOS</legend>
            <div className="fields-row">
              <FormField label="رقم المشروع"><input value={draft.epmosProjectId} onChange={(e) => update("epmosProjectId", e.target.value)} placeholder="رقم المشروع في المنصة" /></FormField>
              <FormField label="التصنيف"><input value={draft.epmosClassification} onChange={(e) => update("epmosClassification", e.target.value)} placeholder="مثال: مشروع تحولي / تشغيلي" /></FormField>
            </div>
            <div className="fields-row">
              <FormField label="المحفظة"><input value={draft.epmosPortfolio} onChange={(e) => update("epmosPortfolio", e.target.value)} placeholder="اسم المحفظة" /></FormField>
              <FormField label="البرنامج"><input value={draft.epmosProgram} onChange={(e) => update("epmosProgram", e.target.value)} placeholder="اسم البرنامج" /></FormField>
            </div>
          </fieldset>
          <FormField label="وصف مختصر للاحتياج"><textarea value={draft.needDescription} onChange={(e) => update("needDescription", e.target.value)} placeholder="مثال: نحتاج تجهيز قاعة تدريب لـ 40 متدرب بشاشات وأجهزة حاسب، مع التركيب والتدريب والضمان." /><small>كلما كان الوصف أوضح، أصبحت أسئلة المساعد واقتراحاته أدق.</small></FormField>
          <FormField label="ملاحظات المختص"><textarea value={draft.specialistNotes} onChange={(e) => update("specialistNotes", e.target.value)} placeholder="أي شروط أو معلومات إضافية..." /></FormField>
        </form>
        <aside className="assistant-help"><h2>يساعدك المساعد</h2><ul><li>لا يوجد حقل إجباري ويمكن حفظ الكراسة كمسودة.</li><li>يستخدم وصف الاحتياج لبناء أسئلة مناسبة للمشروع.</li><li>يسأل عن البيانات الناقصة بدل افتراضها.</li><li>يمكن تعديل أي معلومة قبل الإرسال.</li></ul></aside>
      </div>
      <div className="form-actions"><button className="button button-primary" disabled={Boolean(imported && !draft.contractType)} form="project-details" type="submit">متابعة إلى أسئلة المساعد</button><button className="button button-secondary" type="button" onClick={save}>{saved ? "تم حفظ المسودة ✓" : "حفظ كمسودة"}</button><button className="button button-secondary new-booklet-reset" type="button" onClick={startNewBooklet}>بدء كراسة جديدة</button><Link className="button button-secondary" href="/">إلغاء</Link></div>
    </div>
  );
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) { return <label className="form-field"><span>{label}</span>{children}</label>; }
