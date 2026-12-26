"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { evaluateUploadMechanisms, procurementChecks, requiresAuthorityReferral } from "./rules";
import { UploadedBookletAnalysis } from "./types";
import { downloadBlob, saveFinalFile, saveUploadedRecord } from "./uploaded-records";
import { brandApprovalWarning, containsProcurementBrand, neutralDescription } from "@/features/new-booklet/imported-procurement";
import { SuggestionPreview } from "@/features/new-booklet/suggestion-preview";

const steps = ["رفع الملف", "البيانات", "جدول الكميات", "الفحوصات", "الآليات", "اعتماد المدير", "النسخة النهائية"];
const money = new Intl.NumberFormat("ar-SA", { maximumFractionDigits: 0 });
type ItemText = Pick<UploadedBookletAnalysis["items"][number], "description" | "specifications">;
type NeutralProposal = { no: number; before: ItemText; after: ItemText };

export function UploadBookletFlow() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<UploadedBookletAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [authorityResponse, setAuthorityResponse] = useState("");
  const [authoritySent, setAuthoritySent] = useState(false);
  const [managerComment, setManagerComment] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [emailRecipient, setEmailRecipient] = useState("procurement@example.test");
  const [emailSubject, setEmailSubject] = useState("");
  const [proposals, setProposals] = useState<NeutralProposal[]>([]);
  const [revisions, setRevisions] = useState<Record<number, ItemText[]>>({});
  const proposal = proposals[0];

  const checks = useMemo(() => analysis ? procurementChecks(analysis) : [], [analysis]);
  const mechanisms = useMemo(() => analysis ? evaluateUploadMechanisms(analysis) : [], [analysis]);
  const requiresAuthority = Boolean(analysis && requiresAuthorityReferral(analysis));

  async function analyze() {
    if (!file) return;
    setLoading(true); setError("");
    try {
      const form = new FormData(); form.append("file", file);
      const response = await fetch("/api/uploaded-booklets/analyze", { method: "POST", body: form });
      const contentType = response.headers.get("content-type") || "";
      const data = contentType.includes("application/json") ? await response.json() : { error: response.ok ? "استجابة غير متوقعة من الخادم." : "حدث خطأ داخلي أثناء قراءة الملف. أعد المحاولة أو شغّل الخادم من جديد." };
      if (!response.ok) throw new Error(data.error || "تعذر تحليل الملف.");
      setAnalysis(data); setProposals([]); setRevisions({}); setStep(1);
    } catch (e) { setError(e instanceof Error ? e.message : "تعذر تحليل الملف."); }
    finally { setLoading(false); }
  }

  function updateItem(index: number, key: "description" | "specifications" | "unit" | "qty" | "code" | "officialName", value: string) {
    setAnalysis((current) => current ? { ...current, items: current.items.map((item, i) => i === index ? { ...item, [key]: key === "qty" ? Number(value) : value, ...(key === "code" ? { listed: Boolean(value) } : {}) } : item) } : current);
  }

  function reviewNeutralWording(itemNos: number[]) {
    const neutralizeText = (value: string) => {
      if (!containsProcurementBrand(value)) return value;
      const rewritten = value
      .replace(/كراسي مكتبية\s+Herman\s+Miller\s+Aeron\s+قابلة لتعديل الارتفاع/gi, "كراسي مكتبية مريحة قابلة لتعديل الارتفاع أو ما يعادلها")
      .replace(/شاشات عرض\s+Samsung\s+75\s*بوصة\s+لقاعات الاجتماعات/gi, "شاشات عرض 75 بوصة لقاعات الاجتماعات أو ما يعادلها")
      .replace(/حاسب محمول\s+Lenovo\s+ThinkPad\s*T14[،,]?/gi, "حاسب محمول للأعمال،")
      .replace(/طابعات ليزر متعددة المهام\s+HP\s+LaserJet\s+Pro/gi, "طابعات ليزر متعددة المهام أو ما يعادلها")
      .replace(/NetBotz/gi, "نظام مراقبة الرفوف")
      .replace(/Fluke Versiv DSX-8000/gi, "جهاز تحليل واعتماد الكابلات");
      return containsProcurementBrand(rewritten) ? neutralDescription(rewritten) || rewritten : rewritten;
    };
    setProposals((analysis?.items ?? []).filter((item) => itemNos.includes(item.no)).map(({ no, description, specifications }) => ({
      no,
      before: { description, specifications },
      after: {
        description: neutralizeText(description),
        specifications: specifications === undefined ? undefined : neutralizeText(specifications),
      },
    })));
  }

  function editProposal(text: Partial<ItemText>) {
    setProposals(([first, ...rest]) => first ? [{ ...first, after: { ...first.after, ...text } }, ...rest] : []);
  }

  function replaceItemText(no: number, text: ItemText) {
    setAnalysis((current) => current ? {
      ...current, items: current.items.map((item) => item.no === no ? { ...item, ...text } : item),
    } : current);
  }

  function nextProposal() {
    setProposals((current) => current.slice(1));
  }

  function acceptProposal() {
    if (!proposal || !proposal.after.description.trim()) return;
    const { no, before, after } = proposal;
    if (before.description !== after.description || before.specifications !== after.specifications) {
      replaceItemText(no, after);
      setRevisions((current) => ({ ...current, [no]: [...(current[no] ?? []), before] }));
    }
    nextProposal();
  }

  function undoNeutralWording(no: number) {
    const history = revisions[no];
    if (!history?.length) return;
    replaceItemText(no, history[history.length - 1]);
    setRevisions((current) => ({ ...current, [no]: current[no].slice(0, -1) }));
  }

  function mergeDuplicate() {
    setAnalysis((current) => {
      if (!current) return current;
      const first = current.items.find((item) => item.no === 12); const second = current.items.find((item) => item.no === 22);
      if (!first || !second || first.description.toLowerCase() !== second.description.toLowerCase()
        || (first.specifications ?? "").trim().toLowerCase() !== (second.specifications ?? "").trim().toLowerCase()) return current;
      return { ...current, items: current.items.filter((item) => item.no !== 22).map((item) => item.no === 12 ? { ...item, qty: item.qty + second.qty } : item) };
    });
  }

  function continueToMechanisms() {
    const defaults = mechanisms.filter((item) => item.status === "applies").map((item) => item.id);
    setSelectedIds(defaults); setStep(4);
  }

  function approveBooklet() {
    const remainingBrands = checks.some((check) => check.id === "brands" && check.itemNos?.length);
    if (remainingBrands && !window.confirm(brandApprovalWarning)) return;
    setStep(6);
  }

  async function createFinalBlob() {
    if (!analysis) return;
    const exportData = { analysis, mechanisms, selectedIds, authorityResponse };
    let response: Response;
    if (file) { const form = new FormData(); form.append("file", file); form.append("data", JSON.stringify(exportData)); response = await fetch("/api/uploaded-booklets/export", { method: "POST", body: form }); }
    else response = await fetch("/api/uploaded-booklets/export", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(exportData) });
    if (!response.ok) { setError("تعذر إنشاء الملف النهائي."); return; }
    return response.blob();
  }

  async function download() {
    const blob = await createFinalBlob(); if (!blob || !analysis) return;
    downloadBlob(blob, `الكراسة-المحدثة-${analysis.sourceName.replace(/\.(pdf|docx)$/i, "")}.${analysis.sourceType === "pdf" ? "pdf" : "docx"}`);
  }

  async function simulateEmail() {
    if (!analysis || emailSent) return;
    setLoading(true); setError("");
    try {
      const blob = await createFinalBlob(); if (!blob) return;
      const now = new Date(); const id = `UPL-${now.getFullYear()}-${String(now.getTime()).slice(-6)}`;
      const outputName = `الكراسة-المحدثة-${analysis.sourceName.replace(/\.(pdf|docx)$/i, "")}.${analysis.sourceType === "pdf" ? "pdf" : "docx"}`;
      const chosen = mechanisms.filter((item) => selectedIds.includes(item.id));
      await saveFinalFile(id, blob);
      saveUploadedRecord({ id, projectName: analysis.name, sourceName: analysis.sourceName, outputName, outputType: analysis.sourceType, contractType: analysis.contractType, estimatedValue: analysis.estimatedValue, itemCount: analysis.items.length, mandatoryCount: analysis.items.filter((item) => item.listed).length, mechanismLabels: chosen.map((item) => item.label), annexNames: Array.from(new Set(chosen.flatMap((item) => item.annexes))), recipient: emailRecipient, subject: emailSubject || `الكراسة المحدثة — ${analysis.name}`, assignedEmployee: "ريم الدوسري", status: "sent-simulation", sentAt: now.toISOString() });
      setEmailSent(true); router.push(`/tracking?uploaded=${encodeURIComponent(id)}`);
    } catch { setError("تعذر حفظ عملية الإرسال في لوحة المتابعة."); }
    finally { setLoading(false); }
  }

  return <div className="upload-flow">
    <ol className="upload-steps">{steps.map((label, index) => <li className={index === step ? "active" : index < step ? "done" : ""} key={label}><span>{index < step ? "✓" : index + 1}</span>{label}</li>)}</ol>

    {step === 0 && <section className="upload-card upload-start"><div className="upload-mark">⇧</div><h1>ارفع كراسة الشروط والمواصفات</h1><p>يقبل Word (.docx) وPDF الذي يحتوي على نص. ملفات PDF الممسوحة ضوئيًا غير مدعومة حاليًا.</p><label className="upload-drop"><input accept=".docx,.pdf" onChange={(event) => { setFile(event.target.files?.[0] || null); setError(""); }} type="file"/><strong>{file ? file.name : "اختر الملف أو اسحبه هنا"}</strong><small>الحد الأقصى 20 ميجابايت · بيانات اصطناعية فقط</small></label>{error && <p className="upload-error">{error}</p>}<button className="button button-primary" disabled={!file || loading} onClick={analyze}>{loading ? "جارٍ استخراج الكراسة وجدول الكميات…" : "رفع وتحليل الكراسة"}</button></section>}

    {analysis && step === 1 && <section className="upload-card"><header><div><span className="upload-kicker">تم الاستخراج · {analysis.extractionMode === "ai" ? "ذكاء اصطناعي" : analysis.extractionMode === "sample" ? "بيانات اختبار موثقة" : "استخراج محلي"}</span><h1>راجع بيانات المنافسة</h1><p>أكمل البيانات السرية أو غير الموجودة قبل متابعة الفحص.</p></div><span className="file-pill">{analysis.sourceName}</span></header><div className="upload-form-grid"><label><span>اسم المشروع</span><input value={analysis.name} onChange={(e) => setAnalysis({ ...analysis, name: e.target.value })}/></label><label><span>الجهة</span><input value={analysis.entity} onChange={(e) => setAnalysis({ ...analysis, entity: e.target.value })}/></label><label><span>مدة العقد (شهر)</span><input min="0" type="number" value={analysis.durationMonths || ""} onChange={(e) => setAnalysis({ ...analysis, durationMonths: Number(e.target.value) })}/></label><label><span>نوع العقد *</span><select value={analysis.contractType} onChange={(e) => setAnalysis({ ...analysis, contractType: e.target.value as UploadedBookletAnalysis["contractType"] })}><option value="">اختر النوع</option><option>توريد</option><option>خدمات</option><option>أعمال</option></select></label><label className="wide"><span>مكان التنفيذ</span><input value={analysis.location} onChange={(e) => setAnalysis({ ...analysis, location: e.target.value })}/></label><label><span>القيمة التقديرية شاملة الضريبة (سرية) *</span><input inputMode="numeric" type="number" value={analysis.estimatedValue || ""} onChange={(e) => setAnalysis({ ...analysis, estimatedValue: Number(e.target.value) })}/></label></div><div className="upload-actions"><button className="button button-secondary" onClick={() => setStep(0)}>السابق</button><button className="button button-primary" disabled={!analysis.contractType || !analysis.estimatedValue} onClick={() => setStep(2)}>مراجعة {analysis.items.length} بندًا</button></div></section>}

    {analysis && step === 2 && <section className="upload-card"><header><div><span className="upload-kicker">جدول قابل للتعديل</span><h1>راجع البنود والمطابقة</h1><p>صحح الوصف والوحدة والكمية، ثم راجع نتيجة القائمة الإلزامية.</p></div><strong>{analysis.items.filter((x) => x.listed).length} مطابق من {analysis.items.length}</strong></header><div className="upload-table-wrap"><table className="upload-table"><thead><tr><th>#</th><th>الوصف</th><th>الوحدة</th><th>الكمية</th><th>المنتج الرسمي</th><th>الرمز</th></tr></thead><tbody>{analysis.items.map((item, index) => <tr key={item.no}><td>{item.no}</td><td><textarea dir="ltr" value={item.description} onChange={(e) => updateItem(index, "description", e.target.value)}/>{item.specifications !== undefined && <textarea aria-label="المواصفات" value={item.specifications} onChange={(e) => updateItem(index, "specifications", e.target.value)}/>}{Boolean(revisions[item.no]?.length) && <div className="quantity-row-actions"><small className="imported-price">✎ عُدّل</small><button type="button" onClick={() => undoNeutralWording(item.no)}>تراجع</button></div>}</td><td><input value={item.unit} onChange={(e) => updateItem(index, "unit", e.target.value)}/></td><td><input min="0" type="number" value={item.qty} onChange={(e) => updateItem(index, "qty", e.target.value)}/></td><td><input value={item.officialName} placeholder="غير مدرج" onChange={(e) => updateItem(index, "officialName", e.target.value)}/></td><td><input className="code-input" value={item.code} placeholder="—" onChange={(e) => updateItem(index, "code", e.target.value)}/></td></tr>)}</tbody></table></div><div className="upload-actions"><button className="button button-secondary" onClick={() => setStep(1)}>السابق</button><button className="button button-primary" onClick={() => setStep(3)}>تشغيل فحوصات المشتريات</button></div></section>}

    {analysis && step === 3 && <section className="upload-card"><header><div><span className="upload-kicker">فحص آلي قابل للمراجعة</span><h1>فحوصات المشتريات</h1><p>التنبيهات لا تعدل الكراسة قبل موافقتك.</p></div></header><div className="check-grid">{checks.map((check) => <article className={`check-result ${check.tone}`} key={check.id}><i>{check.tone === "success" ? "✓" : "!"}</i><div><strong>{check.title}</strong><p>{check.detail}</p>{check.id === "brands" && check.itemNos?.length ? <button disabled={Boolean(proposal)} onClick={() => reviewNeutralWording(check.itemNos ?? [])}>صياغة محايدة</button> : null}{check.id === "duplicates" && check.itemNos?.length ? <button disabled={Boolean(proposal)} onClick={mergeDuplicate}>دمج البندين</button> : null}</div></article>)}</div>
      {proposal && <SuggestionPreview
        key={proposal.no}
        title={`صياغة محايدة للبند ${proposal.no}`}
        before={[proposal.before.description, proposal.before.specifications].filter(Boolean).join("\n")}
        after={proposal.after.description}
        onEdit={(description) => editProposal({ description })}
        specifications={proposal.after.specifications === undefined ? undefined : {
          value: proposal.after.specifications,
          onEdit: (specifications) => editProposal({ specifications }),
        }}
        onAccept={acceptProposal}
        onDiscard={nextProposal}
      />}
      <div className="upload-actions"><button className="button button-secondary" onClick={() => { setProposals([]); setStep(2); }}>العودة للبنود</button><button className="button button-primary" disabled={Boolean(proposal)} onClick={continueToMechanisms}>تحديد الآليات</button></div></section>}

    {analysis && step === 4 && <section className="upload-card"><header><div><span className="upload-kicker">محرك قواعد ثابت</span><h1>آليات المحتوى المحلي</h1><p>راجع السبب والمرجع، ثم اختر الآليات التي سترسلها لمدير المشتريات.</p></div><strong>{money.format(analysis.estimatedValue)} ريال شامل الضريبة</strong></header>{requiresAuthority && <div className="authority-box"><strong>تتطلب الكراسة مسار الهيئة</strong><p>القيمة 25 مليون ريال أو أكثر شاملة الضريبة؛ تُحال الكراسة للهيئة مهما كان نوع العقد، ويجب تسجيل إفادتها قبل الإرسال للمدير.</p>{!authoritySent ? <button className="button button-secondary" onClick={() => setAuthoritySent(true)}>إحالة للهيئة (محاكاة)</button> : <label><span>إفادة الهيئة</span><textarea value={authorityResponse} onChange={(e) => setAuthorityResponse(e.target.value)} placeholder="سجل إفادة الهيئة أو قرارها…"/></label>}</div>}<div className="mechanisms-list">{mechanisms.map((item) => { const checked = selectedIds.includes(item.id); const decisionLabel = item.id === "additional" ? "تحددها اللجنة" : "تحددها الهيئة"; return <article className={`${item.status} ${checked ? "selected" : ""}`} key={item.id} onClick={() => item.status !== "not-applies" && setSelectedIds((ids) => checked ? ids.filter((id) => id !== item.id) : [...ids.filter((id) => !(item.id === "weight" && id === "minimum") && !(item.id === "minimum" && id === "weight")), item.id])}><i>{checked ? "✓" : item.status === "not-applies" ? "—" : "+"}</i><div><strong>{item.label}</strong><p>{item.reason}</p><small>{item.reference}</small></div><span>{item.status === "applies" ? "تنطبق" : item.status === "decision" ? decisionLabel : "لا تنطبق"}</span></article>})}</div><div className="upload-actions"><button className="button button-secondary" onClick={() => setStep(3)}>السابق</button><button className="button button-primary" disabled={!selectedIds.length || (requiresAuthority && (!authoritySent || !authorityResponse.trim()))} onClick={() => setStep(5)}>إرسال لمدير المشتريات</button></div></section>}

    {analysis && step === 5 && <section className="upload-card manager-approval"><span className="upload-kicker">بانتظار مدير المشتريات</span><h1>اعتماد الآليات والتضمين</h1><p>أرسل الموظف المسند الكراسة بعد مراجعة {analysis.items.length} بندًا واختيار {selectedIds.length} آليات.</p><div className="approval-summary"><strong>{analysis.name}</strong><span>{analysis.contractType} · {money.format(analysis.estimatedValue)} ريال</span>{mechanisms.filter((x) => selectedIds.includes(x.id)).map((x) => <small key={x.id}>✓ {x.label}</small>)}</div><label><span>تعليق المدير (عند الإعادة)</span><textarea value={managerComment} onChange={(e) => setManagerComment(e.target.value)} placeholder="اكتب سبب الإعادة…"/></label><div className="upload-actions"><button className="button return-button" disabled={!managerComment.trim()} onClick={() => setStep(4)}>إعادة للموظف</button><button className="button button-primary" onClick={approveBooklet}>اعتماد وتوليد الكراسة</button></div></section>}

    {analysis && step === 6 && <section className="upload-card final-booklet"><div className="success-mark">✓</div><h1>الكراسة المحدثة جاهزة</h1><p>تم تضمين القسم التاسع، وتعبئة بيانات القائمة الإلزامية والرموز، وإضافة الملاحق بأسمائها.</p><div className="final-file"><div><strong>الكراسة المحدثة</strong><span>{analysis.items.length} بندًا · {selectedIds.length} آليات · {new Set(mechanisms.filter((x) => selectedIds.includes(x.id)).flatMap((x) => x.annexes)).size} ملاحق</span></div><button className="button button-primary" onClick={download}>تنزيل الكراسة</button></div><div className="email-simulation"><h2>إرسال بالبريد (محاكاة)</h2><label><span>المستلم</span><input value={emailRecipient} onChange={(event) => setEmailRecipient(event.target.value)} dir="ltr"/></label><label><span>الموضوع</span><input value={emailSubject || `الكراسة المحدثة — ${analysis.name}`} onChange={(event) => setEmailSubject(event.target.value)}/></label><p>المرفقات: الكراسة المحدثة وملاحق المحتوى المحلي. بعد المحاكاة ستنتقل العملية إلى لوحة المتابعة.</p><button className="button button-secondary" disabled={emailSent || loading || !emailRecipient.trim()} onClick={simulateEmail}>{emailSent ? "تم تسجيل محاكاة الإرسال ✓" : loading ? "جارٍ تجهيز المرفقات…" : "محاكاة الإرسال ونقلها للمتابعة"}</button></div>{error && <p className="upload-error">{error}</p>}</section>}
  </div>;
}
