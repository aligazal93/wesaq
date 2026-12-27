"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { loadSavedBooklets, type SavedBooklet, type SavedBookletStage } from "@/features/booklets/saved-booklets";
import { downloadBlob, loadFinalFile, loadUploadedRecords, type UploadedBookletRecord } from "@/features/upload-booklet/uploaded-records";

const stageDefinitions: Array<{ stage: SavedBookletStage; label: string }> = [
  { stage: "project", label: "لدى مدير المشروع" },
  { stage: "pmo", label: "لدى PMO" },
  { stage: "assignment", label: "التوجيه والإسناد" },
  { stage: "procurement", label: "مراجعة موظف المشتريات" },
  { stage: "authority", label: "سلسلة الموافقات والهيئة" },
  { stage: "returned", label: "معادة للتعديل" },
  { stage: "approved", label: "معتمدة للطرح" },
];

function formatDuration(milliseconds: number) {
  if (milliseconds < 1000) return "أقل من ثانية";
  if (milliseconds < 60000) return `${(milliseconds / 1000).toFixed(1)} ثانية`;
  if (milliseconds < 3600000) return `${Math.round(milliseconds / 60000)} دقيقة`;
  if (milliseconds < 86400000) return `${(milliseconds / 3600000).toFixed(1)} ساعة`;
  return `${(milliseconds / 86400000).toFixed(1)} يوم`;
}

function stageEnteredAt(booklet: SavedBooklet) {
  const latest = [...(booklet.history || [])].reverse().find((row) => row.stage === booklet.stage);
  return new Date(latest?.enteredAt || booklet.updatedAt || booklet.createdAt).getTime();
}

export function TrackingDashboard() {
  const [rows, setRows] = useState<SavedBooklet[]>([]);
  const [period, setPeriod] = useState("آخر 90 يومًا");
  const [department, setDepartment] = useState("كل الإدارات");
  const [selectedId, setSelectedId] = useState("");
  const [uploadedRows, setUploadedRows] = useState<UploadedBookletRecord[]>([]);
  const [selectedUploadedId, setSelectedUploadedId] = useState("");
  const [downloadError, setDownloadError] = useState("");

  useEffect(() => {
    setRows(loadSavedBooklets());
    setUploadedRows(loadUploadedRecords());
    setSelectedId(new URLSearchParams(window.location.search).get("booklet") || "");
    setSelectedUploadedId(new URLSearchParams(window.location.search).get("uploaded") || "");
  }, []);

  async function downloadUploaded(record: UploadedBookletRecord) {
    const blob = await loadFinalFile(record.id);
    if (!blob) { setDownloadError("الملف النهائي غير موجود على هذا الجهاز. أعد إنشاء المحاكاة من الملف الأصلي."); return; }
    setDownloadError(""); downloadBlob(blob, record.outputName);
  }

  const departments = useMemo(() => Array.from(new Set(rows.map((row) => row.project.department.trim()).filter(Boolean))), [rows]);
  const filteredRows = useMemo(() => {
    const now = new Date();
    const start = period === "آخر 30 يومًا"
      ? now.getTime() - (30 * 86400000)
      : period === "آخر 90 يومًا"
        ? now.getTime() - (90 * 86400000)
        : new Date(now.getFullYear(), 0, 1).getTime();
    return rows.filter((row) => new Date(row.createdAt).getTime() >= start && (department === "كل الإدارات" || row.project.department === department));
  }, [department, period, rows]);

  const analyses = filteredRows.flatMap((row) => row.workflowAnalysis ? [row.workflowAnalysis] : []);
  const inspectedCount = analyses.length;
  const issueCount = analyses.reduce((total, analysis) => total + analysis.detectedIssueCount, 0);
  const recommendationCount = analyses.reduce((total, analysis) => total + analysis.recommendations.length, 0);
  const averageDuration = inspectedCount ? analyses.reduce((total, analysis) => total + analysis.durationMs, 0) / inspectedCount : 0;
  const averageMatch = inspectedCount ? Math.round(analyses.reduce((total, analysis) => total + analysis.matchScore, 0) / inspectedCount) : 0;
  const averageCompleteness = inspectedCount ? Math.round(analyses.reduce((total, analysis) => total + analysis.completenessScore, 0) / inspectedCount) : 0;

  const opportunities = useMemo(() => {
    const grouped = new Map<string, { name: string; count: number; reason: string }>();
    filteredRows.forEach((row) => row.workflowAnalysis?.opportunities.filter((item)=>item.name.trim().length>=3&&item.count>0).forEach((item) => {
      const current = grouped.get(item.name);
      grouped.set(item.name, { name: item.name, count: (current?.count || 0) + item.count, reason: item.reason || current?.reason || "" });
    }));
    return Array.from(grouped.values()).sort((a, b) => b.count - a.count).slice(0, 8);
  }, [filteredRows]);
  const maxOpportunityCount = Math.max(1, ...opportunities.map((item) => item.count));

  const requestedBooklet = rows.find((row) => row.id === selectedId);
  const latestApproved = [...filteredRows].filter((row) => row.stage === "approved").sort((a, b) => +new Date(b.approvedAt || b.updatedAt) - +new Date(a.approvedAt || a.updatedAt))[0];
  const focusedBooklet = requestedBooklet || latestApproved;
  const focusedAnalysis = focusedBooklet?.workflowAnalysis;
  const focusedUploaded = uploadedRows.find((row) => row.id === selectedUploadedId);

  const metrics = [
    { label: "الكراسات المحللة", value: String(inspectedCount), detail: `من ${filteredRows.length} كراسة في النطاق الحالي`, tone: "navy" },
    { label: "ملاحظات اكتشفها التحليل", value: String(issueCount), detail: "محسوبة من فحص بيانات الكراسات", tone: "danger" },
    { label: "توصيات مولدة", value: String(recommendationCount), detail: "مرتبطة بالبيانات المدخلة", tone: "success" },
    { label: "متوسط زمن التحليل", value: inspectedCount ? formatDuration(averageDuration) : "—", detail: "من عمليات التحليل المحفوظة", tone: "blue" },
  ];

  return (
    <div className="mx-auto flex max-w-[1116px] flex-col gap-5 max-[680px]:w-full max-[680px]:min-w-0">
      {focusedUploaded ? <section className="rounded-2xl border border-[#bfe4d4] bg-[#f5fcf9] p-5 shadow-card" aria-live="polite">
        <div className="flex items-start justify-between gap-4 max-[680px]:flex-col"><div><span className="inline-flex rounded-full bg-[#dff4eb] px-3 py-1 text-xs font-semibold text-success">تم الإرسال — محاكاة</span><h2 className="mb-1 mt-3 text-xl font-bold">{focusedUploaded.projectName}</h2><p className="m-0 text-sm text-muted">{focusedUploaded.id} · أرسلها {focusedUploaded.assignedEmployee} إلى {focusedUploaded.recipient}</p></div><button className="button button-primary max-[680px]:w-full" onClick={() => downloadUploaded(focusedUploaded)}>تنزيل النسخة النهائية</button></div>
        <div className="mt-4 grid grid-cols-4 gap-3 max-[680px]:grid-cols-2"><div className="rounded-xl bg-white p-3"><small className="text-muted">نوع العقد</small><strong className="mt-1 block text-sm">{focusedUploaded.contractType}</strong></div><div className="rounded-xl bg-white p-3"><small className="text-muted">البنود</small><strong className="mt-1 block text-sm">{focusedUploaded.itemCount}</strong></div><div className="rounded-xl bg-white p-3"><small className="text-muted">مطابقة إلزامية</small><strong className="mt-1 block text-sm">{focusedUploaded.mandatoryCount}</strong></div><div className="rounded-xl bg-white p-3"><small className="text-muted">وقت الإرسال</small><strong className="mt-1 block text-sm">{new Date(focusedUploaded.sentAt).toLocaleString("ar-SA")}</strong></div></div>
        {downloadError ? <p className="mb-0 mt-3 text-sm text-danger">{downloadError}</p> : null}
      </section> : null}
      {focusedBooklet?.stage === "approved" && focusedAnalysis ? <section className="rounded-2xl border border-[#bfc8ff] bg-[#f7f8ff] p-5 shadow-card" aria-live="polite">
        <div className="flex items-start justify-between gap-4 max-[680px]:flex-col">
          <div><span className="inline-flex rounded-full bg-[#e9f6f0] px-3 py-1 text-xs font-semibold text-success">تم اعتماد الكراسة ونقلها للمتابعة</span><h2 className="mb-1 mt-3 text-xl font-bold">{focusedBooklet.project.projectName || focusedBooklet.id}</h2><p className="m-0 text-sm text-muted">{focusedBooklet.id} · {focusedBooklet.project.department || "إدارة غير محددة"}</p></div>
        </div>
        <p className="mb-0 mt-4 text-sm leading-7 text-[#303752]">{focusedAnalysis.summary}</p>
        <div className="mt-4 grid grid-cols-2 gap-3 max-[680px]:grid-cols-1">
          <div className="rounded-xl bg-white p-4"><h3 className="mt-0 text-sm">ملاحظات التحليل</h3>{focusedAnalysis.risks.length ? <ul className="mb-0 grid gap-2 pr-5 text-sm text-muted">{focusedAnalysis.risks.map((risk) => <li key={risk}>{risk}</li>)}</ul> : <p className="mb-0 text-sm text-success">لم يسجل التحليل ملاحظات إضافية.</p>}</div>
          <div className="rounded-xl bg-white p-4"><h3 className="mt-0 text-sm">التوصيات</h3>{focusedAnalysis.recommendations.length ? <ul className="mb-0 grid gap-2 pr-5 text-sm text-muted">{focusedAnalysis.recommendations.map((item) => <li key={item}>{item}</li>)}</ul> : <p className="mb-0 text-sm text-muted">لا توجد توصيات إضافية.</p>}</div>
        </div>
        <div className="mt-4 flex justify-end"><Link className="button button-secondary" href={`/booklets/${focusedBooklet.id}/file`}>عرض ملف الكراسة</Link></div>
      </section> : null}

      <header className="flex items-center justify-between gap-5 max-[680px]:items-start max-[680px]:flex-col">
        <div><h1 className="m-0 text-2xl font-bold">لوحة المتابعة</h1><p className="mt-1 text-[13.5px] text-muted">المؤشرات محسوبة من الكراسات المحفوظة ونتائج فحص اكتمال البيانات.</p></div>
        <div className="flex gap-2 max-[680px]:w-full max-[680px]:overflow-x-auto">
          <select className="h-8 rounded-full border-0 bg-white px-3 text-xs font-medium text-brand outline-none max-[680px]:min-w-[130px] max-[680px]:flex-1" aria-label="الفترة" onChange={(event) => setPeriod(event.target.value)} value={period}><option>آخر 90 يومًا</option><option>آخر 30 يومًا</option><option>هذا العام</option></select>
          <select className="h-8 rounded-full border-0 bg-white px-3 text-xs font-medium text-brand outline-none max-[680px]:min-w-[130px] max-[680px]:flex-1" aria-label="الإدارة" onChange={(event) => setDepartment(event.target.value)} value={department}><option>كل الإدارات</option>{departments.map((item) => <option key={item}>{item}</option>)}</select>
        </div>
      </header>

      <section className="grid grid-cols-4 gap-4 max-[1050px]:grid-cols-2 max-[680px]:gap-2.5 max-[420px]:grid-cols-1" aria-label="مؤشرات الأداء">
        {metrics.map((metric) => <article className="flex min-w-0 flex-col items-start gap-1 rounded-2xl border border-line bg-white px-6 py-[22px] shadow-card max-[680px]:px-3.5 max-[680px]:py-4 max-[420px]:items-center max-[420px]:text-center" key={metric.label}><span className="text-[13px] text-muted">{metric.label}</span><strong className={`text-[32px] leading-tight max-[680px]:text-[25px] ${metric.tone === "danger" ? "text-[#b42727]" : metric.tone === "success" ? "text-success" : metric.tone === "blue" ? "text-brand" : "text-navy"}`}>{metric.value}</strong><small className="text-[12.5px] text-[#80869f]">{metric.detail}</small></article>)}
      </section>

      <section className="grid grid-cols-[minmax(0,1fr)_380px] items-start gap-5 max-[1050px]:grid-cols-1">
        <article className="min-w-0 rounded-2xl border border-line bg-white px-6 py-[22px] max-[680px]:px-3.5 max-[680px]:py-[18px]">
          <h2 className="m-0 text-[17px] font-bold">بنود الكراسات محل المتابعة</h2>
          <p className="mt-[7px] text-[13px] text-muted">مجمعة من جداول الكميات الفعلية للكراسات ضمن الفلاتر الحالية.</p>
          {opportunities.length ? <div className="mt-[18px] grid gap-[13px]">{opportunities.map((item) => <div className="grid grid-cols-[240px_minmax(120px,1fr)_40px] items-center gap-3 max-[680px]:grid-cols-[minmax(115px,1fr)_minmax(70px,1fr)_28px] max-[680px]:gap-2" key={item.name} title={item.reason}><span className="text-sm max-[680px]:text-xs">{item.name}</span><div className="h-[18px] overflow-hidden rounded-md bg-[#edeef5] [direction:ltr]"><i className="ml-auto block h-full rounded-md bg-brand" style={{ width: `${(item.count / maxOpportunityCount) * 100}%` }} /></div><strong className="text-center text-sm">{item.count || "—"}</strong></div>)}</div> : <p className="mb-0 mt-5 rounded-xl bg-[#f7f8fc] p-4 text-sm text-muted">لا توجد بنود محللة في النطاق الحالي. ستظهر هنا بعد وصول كراسة إلى شاشة الموافقات.</p>}
        </article>

        <article className="flex min-w-0 flex-col items-start gap-2.5 rounded-2xl border border-line bg-white px-6 py-[22px] max-[680px]:px-3.5 max-[680px]:py-[18px]">
          <h2 className="m-0 text-[17px] font-bold">جودة بيانات البنود</h2>
          <p className="m-0 text-[13px] text-muted">متوسط تقييم التحليلات الفعلية المحفوظة</p>
          <div className="flex w-full items-center justify-start gap-3.5"><strong className="text-[44px] text-success max-[680px]:text-[38px]">{inspectedCount ? `${averageMatch}%` : "—"}</strong><div className="flex flex-col gap-0.5"><b className="text-[13px]">مطابقة الكميات والمواصفات</b><span className="text-[12.5px] text-muted">اكتمال الملف: {inspectedCount ? `${averageCompleteness}%` : "—"}</span></div></div>
          <div className="h-2.5 w-full overflow-hidden rounded-[5px] bg-[#edeef5] [direction:ltr]"><i className="block h-full rounded-[5px] bg-coral" style={{ width: `${averageMatch}%` }} /></div>
          <small className="text-[12.5px] text-[#8a5300]">القيمة تتغير تلقائيًا حسب بيانات الكراسات داخل الفلتر.</small>
        </article>
      </section>

      <section className="min-w-0 rounded-2xl border border-line bg-white px-6 py-[22px] max-[680px]:px-3.5 max-[680px]:py-[18px]">
        <h2 className="mb-3.5 text-[17px] font-bold">الكراسات حسب المرحلة</h2>
        <div className="overflow-x-auto"><table className="w-full min-w-[760px] table-auto border-collapse"><thead><tr>{["المرحلة","العدد","متوسط البقاء الحالي","معادة مرة على الأقل"].map((head,index)=><th className={`bg-[#f5f6fb] px-3.5 py-2.5 text-right text-[12.5px] font-semibold text-muted ${index===0?"min-w-[300px]":"w-40"}`} key={head}>{head}</th>)}</tr></thead><tbody>{stageDefinitions.map(({stage,label}) => {
          const stageRows=filteredRows.filter((row)=>row.stage===stage);
          const averageAge=stageRows.length?stageRows.reduce((total,row)=>total+(Date.now()-stageEnteredAt(row)),0)/stageRows.length:0;
          return <tr key={stage}><td className="border-b border-[#e8eaf3] px-3.5 py-[11px] text-right text-[13px]">{label}</td><td className="border-b border-[#e8eaf3] px-3.5 py-[11px] text-right text-[13px]">{stageRows.length}</td><td className="border-b border-[#e8eaf3] px-3.5 py-[11px] text-right text-[13px]">{stageRows.length?formatDuration(averageAge):"—"}</td><td className="border-b border-[#e8eaf3] px-3.5 py-[11px] text-right text-[13px]">{stageRows.filter((row)=>(row.returnCount||0)>0).length||"—"}</td></tr>;
        })}</tbody></table></div>
      </section>

      <section className="min-w-0 rounded-2xl border border-line bg-white px-6 py-[22px] max-[680px]:px-3.5 max-[680px]:py-[18px]">
        <div className="mb-3.5 flex items-center justify-between gap-3"><div><h2 className="m-0 text-[17px] font-bold">الكراسات المرسلة بالمحاكاة</h2><p className="mb-0 mt-1 text-xs text-muted">سجل الكراسات المرفوعة والنسخ النهائية المحفوظة على هذا الجهاز.</p></div><span className="rounded-full bg-[#e9f6f0] px-3 py-1 text-xs text-success">{uploadedRows.length} عملية</span></div>
        {uploadedRows.length ? <div className="overflow-x-auto"><table className="w-full min-w-[850px] table-auto"><thead><tr><th>الرقم</th><th>المنافسة</th><th>الحالة</th><th>المستلم</th><th>تاريخ الإرسال</th><th>الملف</th></tr></thead><tbody>{uploadedRows.map((record) => <tr key={record.id}><td>{record.id}</td><td>{record.projectName}</td><td><span className="status status-approved">تم الإرسال — محاكاة</span></td><td dir="ltr">{record.recipient}</td><td>{new Date(record.sentAt).toLocaleString("ar-SA")}</td><td><button className="button button-secondary h-9" onClick={() => downloadUploaded(record)}>تنزيل</button></td></tr>)}</tbody></table></div> : <p className="mb-0 rounded-xl bg-[#f7f8fc] p-4 text-sm text-muted">لم تُرسل أي كراسة مرفوعة بالمحاكاة حتى الآن.</p>}
        {downloadError && !focusedUploaded ? <p className="mb-0 mt-3 text-sm text-danger">{downloadError}</p> : null}
      </section>
    </div>
  );
}
