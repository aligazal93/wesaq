"use client";

import Link from "next/link";
import { useState } from "react";
import { WizardStepper } from "./wizard-stepper";

const sections = [
  ["١. وصف المشروع", "توريد وتركيب وتشغيل تجهيزات قاعة تدريب تتسع لأربعين متدربًا، ومركز عمليات مصغّر يضم خوادم وتجهيزات شبكة وكاميرات مراقبة، وفق المواصفات الواردة في جدول الكميات."],
  ["٢. نطاق الأعمال", "يلتزم المتعاقد بتوريد جميع البنود الواردة في جدول الكميات بالكميات المحددة، وتركيبها في المواقع التي تحددها الجهة، وربطها بالشبكة القائمة، واختبارها قبل التسليم."],
  ["٣. المخرجات", "قاعة تدريب مجهزة بالكامل وجاهزة للتشغيل، ومركز عمليات يعمل بكامل طاقته، ومحضر استلام موقّع من الطرفين، وأدلة تشغيل باللغة العربية."],
  ["٤. التركيب والتشغيل والتدريب", "يقدّم المتعاقد تدريبًا للمستخدمين والفنيين على تشغيل التجهيزات وصيانتها الأولية، خلال مدة التنفيذ البالغة ستة أشهر من تاريخ تسليم الموقع."],
  ["٥. الضمان والدعم الفني", "ضمان شامل لمدة سنتين من تاريخ الاستلام الابتدائي، يشمل قطع الغيار والصيانة الوقائية، مع دعم فني خلال ساعات العمل الرسمية."],
];

export function ScopeDraft() {
  const [mode, setMode] = useState("");
  return <div className="new-booklet-page figma-scope-draft">
    <div className="scope-role-line"><i/><strong>دورك:</strong><span>راجع مسودة نطاق العمل، وعدّل اللي تحتاجه.</span></div>
    <WizardStepper currentStep={4}/>
    <div className="figma-scope-layout">
      <article className="figma-scope-document">
        <header><h1>نطاق العمل</h1><span>صاغه المساعد · قابل للتعديل</span></header>
        {sections.map(([title,text]) => <section key={title}><h2>{title}</h2><p contentEditable suppressContentEditableWarning>{text}</p></section>)}
        {mode === "criteria" && <p className="added-criteria">معيار القبول: اجتياز اختبار التشغيل والتسليم دون ملاحظات جوهرية.</p>}
      </article>
      <aside className="figma-writing-tools"><h2>تحسين الصياغة</h2><div><button onClick={() => setMode("short")}>أقصر</button><button onClick={() => setMode("formal")}>أكثر رسمية</button><button onClick={() => setMode("criteria")}>أضف معايير القبول</button></div><h3>تحقق المساعد</h3><ul><li>✓ لا يذكر علامات تجارية أو موردين بعينهم</li><li>✓ المدة متوافقة مع إجاباتك: 6 أشهر</li><li>✓ الضمان والدعم الفني مذكوران</li><li className="warn">! أضف معايير قبول للتركيب والتشغيل</li></ul><p>المرجع: نموذج كراسة وزارة المالية، القسم السابع (نطاق العمل المفصل)</p></aside>
    </div>
    <div className="form-actions"><Link className="button button-primary" href="/new-booklet/library">متابعة إلى مكتبة البنود</Link><Link className="button button-secondary" href="/new-booklet/quantities">رجوع</Link></div>
  </div>;
}
