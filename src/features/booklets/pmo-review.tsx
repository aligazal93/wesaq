"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

const summary = [
  ["نوع العقد", "توريد"],
  ["التكلفة التقديرية", "26,102,000 ريال"],
  ["المسار", "عالية القيمة · تمر بالهيئة"],
  ["البنود", "14 (6 إلزامية)"],
];

const automatedReview = [
  ["مطابقة البنود", "14 بندًا · 6 إلزامية · رمزان صُحّحا", "success"],
  ["فحص النص", "لا ملاحظات", "success"],
  ["التكلفة التقديرية", "ضمن الميزانية المعتمدة", "success"],
  ["بنود غير مدرجة", "1 (طاولات تدريب)", "warning"],
] as const;

export function PmoReview() {
  const router = useRouter();
  const [comment, setComment] = useState("");
  const [decision, setDecision] = useState<"idle" | "approved" | "returned">("idle");

  function returnBooklet() {
    if (!comment.trim()) return;
    setDecision("returned");
  }

  return (
    <div className="pmo-review-page">
      <div className="workflow-role"><i/><strong>دورك:</strong><span>راجع الملخص وكشف التكرار، ثم وافق أو أعد مع تعليق.</span></div>
      <section className="pmo-case-card">
        <header>
          <span className="case-icon"><Image alt="" height={24} src="/assets/figma/case-file.svg" width={24} /></span>
          <div><h1>توريد تجهيزات قاعة التدريب ومركز العمليات</h1><p>SIM-2027-031 · إدارة التدريب والتطوير · منيرة الشهراني</p></div>
          <Link className="button button-secondary" href="/booklets/SIM-2027-031">عرض ملف الكراسة</Link>
        </header>
        <div className="pmo-case-summary">{summary.map(([label, value]) => <article key={label}><span>{label}</span><strong>{value}</strong></article>)}</div>
        <footer><Image alt="" height={10} src="/assets/figma/status-dot.svg" width={10} /><strong>بانتظار: مكتب إدارة المشاريع (PMO)</strong><span>يراجع الملخص ويوافق أو يعيد مع تعليق</span></footer>
      </section>

      <div className="pmo-review-layout">
        <div className="pmo-insights">
          <section className="manager-justification">
            <h2>مبررات مدير المشروع لتخفيض نسبة المحتوى المحلي</h2>
            <blockquote>لا يوجد مصنع وطني ينتج اللوحات التفاعلية متعددة اللمس بالمواصفة المطلوبة خلال مدة التوريد.</blockquote>
          </section>
          <section className="automated-review">
            <h2>ملخص الفحص الآلي</h2>
            <dl>{automatedReview.map(([label, value, state]) => <div key={label}><dt>{label}</dt><dd className={state}>{value}</dd></div>)}</dl>
          </section>
        </div>

        <aside className="pmo-decision">
          <h2>قرار PMO</h2>
          <p>تعليق (اختياري عند الموافقة، ومطلوب عند الإعادة)</p>
          <textarea onChange={(event) => setComment(event.target.value)} placeholder="اكتب تعليقك هنا…" value={comment} />
          <button className="button approve-button" onClick={() => { setDecision("approved"); router.push("/booklets/SIM-2027-031/assignment"); }} type="button">موافقة وإرسال للمشتريات</button>
          <button className="button return-button" disabled={!comment.trim()} onClick={returnBooklet} type="button">إعادة لمدير المشروع</button>
        </aside>
      </div>

      {decision !== "idle" && <p className={`decision-feedback ${decision}`}>{decision === "approved" ? "تمت الموافقة وإرسال الكراسة إلى المشتريات." : "تمت إعادة الكراسة إلى مدير المشروع مع التعليق."}</p>}
    </div>
  );
}
