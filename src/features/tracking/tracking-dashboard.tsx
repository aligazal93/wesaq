"use client";

import { useState } from "react";

const metrics = [
  { label: "الكراسات المفحوصة", value: "42", detail: "+8 عن الربع السابق", tone: "navy" },
  { label: "أخطاء اكتُشفت قبل الطرح", value: "67", detail: "رموز · ملاحق · ضمانات", tone: "danger" },
  { label: "رموز صُححت آليًا", value: "31", detail: "بموافقة مدير المشروع", tone: "success" },
  { label: "متوسط زمن الفحص", value: "48 ثانية", detail: "مقابل ساعات يدويًا", tone: "blue" },
];

const opportunities = [
  { name: "طاولات تدريب قابلة للطي", count: 9 },
  { name: "أجهزة حاسب محمول", count: 7 },
  { name: "أنظمة مؤتمرات مرئية", count: 5 },
  { name: "مستشعرات بيئة غرف الخوادم", count: 4 },
  { name: "حلول تخزين سحابي محلي", count: 3 },
];

const stages = [
  ["مطابقة وتصحيح (مدير المشروع)", "6", "1.2 يوم", "—"],
  ["لدى PMO", "4", "0.8 يوم", "1"],
  ["التوجيه والإسناد", "3", "0.5 يوم", "—"],
  ["مراجعة موظف المشتريات", "5", "2.1 يوم", "2"],
  ["سلسلة الموافقات والهيئة", "2", "6.4 يوم", "—"],
  ["معتمدة للطرح", "22", "—", "3"],
];

export function TrackingDashboard() {
  const [period, setPeriod] = useState("آخر 90 يومًا");
  const [department, setDepartment] = useState("كل الإدارات");
  const [measuring, setMeasuring] = useState(false);

  function measureAccuracy() {
    setMeasuring(true);
    window.setTimeout(() => setMeasuring(false), 900);
  }

  return (
    <div className="mx-auto flex max-w-[1116px] flex-col gap-5 max-[680px]:w-full max-[680px]:min-w-0">
      <header className="flex items-center justify-between gap-5 max-[680px]:items-start max-[680px]:flex-col">
        <div><h1 className="m-0 text-2xl font-bold">لوحة المتابعة</h1><p className="mt-1 text-[13.5px] text-muted">كل الأرقام في هذه اللوحة اصطناعية للمحاكاة</p></div>
        <div className="flex gap-2 max-[680px]:w-full max-[680px]:overflow-x-auto">
          <select className="h-8 rounded-full border-0 bg-white px-3 text-xs font-medium text-brand outline-none max-[680px]:min-w-[130px] max-[680px]:flex-1" aria-label="الفترة" onChange={(event) => setPeriod(event.target.value)} value={period}><option>آخر 90 يومًا</option><option>آخر 30 يومًا</option><option>هذا العام</option></select>
          <select className="h-8 rounded-full border-0 bg-white px-3 text-xs font-medium text-brand outline-none max-[680px]:min-w-[130px] max-[680px]:flex-1" aria-label="الإدارة" onChange={(event) => setDepartment(event.target.value)} value={department}><option>كل الإدارات</option><option>إدارة التدريب</option><option>إدارة التقنية</option></select>
        </div>
      </header>

      <section className="grid grid-cols-4 gap-4 max-[1050px]:grid-cols-2 max-[680px]:gap-2.5 max-[420px]:grid-cols-1" aria-label="مؤشرات الأداء">
        {metrics.map((metric) => <article className="flex min-w-0 flex-col items-start gap-1 rounded-2xl border border-line bg-white px-6 py-[22px] shadow-card max-[680px]:px-3.5 max-[680px]:py-4 max-[420px]:items-center max-[420px]:text-center" key={metric.label}><span className="text-[13px] text-muted">{metric.label}</span><strong className={`text-[32px] leading-tight max-[680px]:text-[25px] ${metric.tone === "danger" ? "text-[#b42727]" : metric.tone === "success" ? "text-success" : metric.tone === "blue" ? "text-brand" : "text-navy"}`}>{metric.value}</strong><small className="text-[12.5px] text-[#80869f]">{metric.detail}</small></article>)}
      </section>

      <section className="grid grid-cols-[minmax(0,1fr)_380px] items-start gap-5 max-[1050px]:grid-cols-1">
        <article className="min-w-0 rounded-2xl border border-line bg-white px-6 py-[22px] max-[680px]:px-3.5 max-[680px]:py-[18px]">
          <h2 className="m-0 text-[17px] font-bold">مطلوبة… وغير مدرجة في القائمة الإلزامية</h2>
          <p className="mt-[7px] text-[13px] text-muted">فرص للمصانع المحلية: أكثر المنتجات طلبًا في كراسات الجهة وليست في القائمة</p>
          <div className="mt-[18px] grid gap-[13px]">
            {opportunities.map((item) => <div className="grid grid-cols-[240px_minmax(120px,1fr)_24px] items-center gap-3 max-[680px]:grid-cols-[minmax(115px,1fr)_minmax(70px,1fr)_20px] max-[680px]:gap-2" key={item.name}><span className="text-sm max-[680px]:text-xs">{item.name}</span><div className="h-[18px] overflow-hidden rounded-md bg-[#edeef5] [direction:ltr]"><i className="ml-auto block h-full rounded-md bg-brand" style={{ width: `${(item.count / 9) * 100}%` }} /></div><strong className="text-center text-sm">{item.count}</strong></div>)}
          </div>
        </article>

        <article className="flex min-w-0 flex-col items-start gap-2.5 rounded-2xl border border-line bg-white px-6 py-[22px] max-[680px]:px-3.5 max-[680px]:py-[18px]">
          <h2 className="m-0 text-[17px] font-bold">دقة مطابقة البنود</h2>
          <p className="m-0 text-[13px] text-muted">اختبار على 44 وصفًا معروفة إجابتها</p>
          <div className="flex w-full items-center justify-start gap-3.5"><strong className="text-[44px] text-success max-[680px]:text-[38px]">91%</strong><div className="flex flex-col gap-0.5"><b className="text-[13px]">محرك الألفاظ</b><span className="text-[12.5px] text-muted">40 من 44 صحيحة</span></div></div>
          <div className="h-2.5 w-full overflow-hidden rounded-[5px] bg-[#edeef5] [direction:ltr]"><i className="block h-full w-[91%] rounded-[5px] bg-coral" /></div>
          <small className="text-[12.5px] text-[#8a5300]">نموذج المعنى: يُقاس على جهاز متصل قبل التسليم</small>
          <button className="inline-flex h-11 items-center justify-center rounded-[11px] border border-[#d3d7ea] bg-white px-[18px] text-sm font-semibold text-brand disabled:cursor-wait disabled:opacity-60" disabled={measuring} onClick={measureAccuracy} type="button">{measuring ? "جارٍ القياس…" : "قياس الدقة الآن"}</button>
        </article>
      </section>

      <section className="min-w-0 rounded-2xl border border-line bg-white px-6 py-[22px] max-[680px]:px-3.5 max-[680px]:py-[18px]">
        <h2 className="mb-3.5 text-[17px] font-bold">الكراسات حسب المرحلة</h2>
        <div className="overflow-x-auto"><table className="w-full min-w-[760px] table-auto border-collapse"><thead><tr>{["المرحلة","العدد","متوسط المدة","معادة مرة على الأقل"].map((head,index)=><th className={`bg-[#f5f6fb] px-3.5 py-2.5 text-right text-[12.5px] font-semibold text-muted ${index===0?"min-w-[300px]":"w-40"}`} key={head}>{head}</th>)}</tr></thead><tbody>{stages.map((row) => <tr key={row[0]}>{row.map((cell) => <td className="border-b border-[#e8eaf3] px-3.5 py-[11px] text-right text-[13px]" key={cell}>{cell}</td>)}</tr>)}</tbody></table></div>
      </section>
    </div>
  );
}
