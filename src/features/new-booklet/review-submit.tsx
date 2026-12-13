"use client";

import Link from "next/link";
import { useState } from "react";
import { WizardStepper } from "./wizard-stepper";

const reviewChecks = [
  ["14 بندًا مطابقة مع القائمة الإلزامية", "ok"],
  ["رمزان صُحّحا بعد موافقتك", "ok"],
  ["نطاق العمل مكتمل الأقسام الخمسة", "ok"],
  ["المحتوى المطلوب: القائمة الإلزامية & التفضيل السعري", "ok"],
  ["الضمان الابتدائي ضمن النطاق النظامي (1–2%)", "ok"],
  ["بند واحد غير مدرج: طاولات تدريب", "warning"],
] as const;

export function ReviewSubmit() {
  const [justification, setJustification] = useState("لا يوجد مصنع وطني ينتج اللوحات التفاعلية متعددة اللمس بالمواصفة المطلوبة خلال مدة التوريد.");
  const [status, setStatus] = useState<"idle" | "draft" | "sent">("idle");

  return (
    <div className="new-booklet-page review-page">
      <div className="scope-role-line"><i/><strong>دورك:</strong><span>تأكد من الملخص، وأرسل الكراسة لمكتب المشاريع.</span></div>
      <WizardStepper currentStep={6} />

      <div className="review-layout">
        <div className="review-main">
          <section className="booklet-summary">
            <h1>ملخص الكراسة</h1>
            <div>
              <article><span>البنود</span><strong>14 (8 إلزامية)</strong></article>
              <article><span>التكلفة التقديرية</span><strong>26.1 مليون</strong></article>
              <article><span>آلية المحتوى المحلي</span><strong>الإلزامية + تفضيل سعري</strong></article>
              <article><span>المسار</span><strong>عالية القيمة</strong></article>
            </div>
          </section>

          <section className="local-content-note">
            <h2>مبررات تخفيض نسبة المحتوى المحلي (اختياري)</h2>
            <p>تظهر لفريق PMO والمشتريات، ولهم قبولها أو إعادة الكراسة مع تعليق.</p>
            <textarea aria-label="مبررات تخفيض نسبة المحتوى المحلي" onChange={(event) => setJustification(event.target.value)} value={justification} />
          </section>
        </div>

        <aside className="preflight-card">
          <h2>فحص الكراسة قبل الإرسال</h2>
          <ul>
            {reviewChecks.map(([text, state]) => <li className={state} key={text}><span>{state === "ok" ? "✓" : "!"}</span>{text}</li>)}
          </ul>
        </aside>
      </div>

      {status !== "idle" && <p className={`submission-feedback ${status}`}>{status === "draft" ? "تم حفظ الكراسة كمسودة." : "تم إرسال الكراسة إلى PMO بنجاح."}</p>}

      <div className="review-actions">
        <button className="button send-button" onClick={() => setStatus("sent")} type="button">إرسال إلى PMO</button>
        <button className="button button-secondary" onClick={() => setStatus("draft")} type="button">حفظ كمسودة</button>
        <Link className="button button-secondary" href="/new-booklet/booklet">رجوع</Link>
      </div>
    </div>
  );
}
