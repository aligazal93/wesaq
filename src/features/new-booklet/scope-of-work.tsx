"use client";

import Link from "next/link";
import { useState } from "react";
import { WizardStepper } from "./wizard-stepper";

const initialSections = [
  ["١. وصف المشروع", "توريد وتركيب وتشغيل تجهيزات قاعة تدريب تتسع لأربعين متدربًا، ومركز عمليات مصغّر يضم خوادم وتجهيزات شبكة وكاميرات مراقبة، وفق المواصفات الواردة في جدول الكميات."],
  ["٢. نطاق الأعمال", "يلتزم المتعاقد بتوريد جميع البنود الواردة في جدول الكميات بالكميات المحددة، وتركيبها في المواقع التي تحددها الجهة، وربطها بالشبكة القائمة، واختبارها قبل التسليم."],
  ["٣. المخرجات", "قاعة تدريب مجهزة بالكامل وجاهزة للتشغيل، ومركز عمليات يعمل بكامل طاقته، ومحضر استلام موقّع من الطرفين، وأدلة تشغيل باللغة العربية."],
  ["٤. التركيب والتشغيل والتدريب", "يقدّم المتعاقد تدريبًا للمستخدمين والفنيين على تشغيل التجهيزات وصيانتها الأولية، خلال مدة التنفيذ البالغة ستة أشهر من تاريخ تسليم الموقع."],
  ["٥. الضمان والدعم الفني", "ضمان شامل لمدة سنتين من تاريخ الاستلام الابتدائي، يشمل قطع الغيار والصيانة الوقائية، مع دعم فني خلال ساعات العمل الرسمية."],
];

const checks = [
  ["لا يذكر علامات تجارية أو موردين بعينهم", "ok"],
  ["المدة متوافقة مع إجاباتك: 6 أشهر", "ok"],
  ["الضمان والدعم الفني مذكوران", "ok"],
  ["أضف معايير قبول للتركيب والتشغيل", "warning"],
] as const;

export function ScopeOfWork() {
  const [tone, setTone] = useState("normal");

  return (
    <div className="new-booklet-page scope-page">
      <WizardStepper currentStep={4} />

      <div className="scope-layout">
        <article className={`scope-document tone-${tone}`}>
          <header><h1>نطاق العمل</h1><span>صاغه المساعد · قابل للتعديل</span></header>
          {initialSections.map(([title, content]) => (
            <section key={title}>
              <h2>{title}</h2>
              <p contentEditable suppressContentEditableWarning>{content}</p>
            </section>
          ))}
        </article>

        <aside className="scope-tools">
          <h2>تحسين الصياغة</h2>
          <div className="writing-actions">
            <button className={tone === "short" ? "selected" : ""} onClick={() => setTone("short")} type="button">أقصر</button>
            <button className={tone === "formal" ? "selected" : ""} onClick={() => setTone("formal")} type="button">أكثر رسمية</button>
            <button className={tone === "criteria" ? "selected" : ""} onClick={() => setTone("criteria")} type="button">أضف معايير القبول</button>
          </div>
          <h3>تحقق المساعد</h3>
          <ul className="assistant-checks">
            {checks.map(([text, state]) => <li className={state} key={text}><span>{state === "ok" ? "✓" : "!"}</span>{text}</li>)}
          </ul>
          <p className="scope-source">المرجع: نموذج كراسة وزارة المالية، القسم السابع (نطاق العمل المفصل)</p>
        </aside>
      </div>

      <div className="form-actions">
        <Link className="button button-primary" href="/new-booklet/cost">متابعة إلى التكلفة التقديرية</Link>
        <Link className="button button-secondary" href="/new-booklet/quantities">رجوع</Link>
      </div>
    </div>
  );
}
