"use client";

import { useState } from "react";

const stages = [
  ["بيانات المشروع", "تجهيز قاعتين للتدريب خلال ٣٠ يومًا من الترسية.", "إنشاء الكراسة"],
  ["نطاق العمل والكميات", "توريد وتركيب شاشتين و٤٠ كرسيًا، مع اختبار الشاشات وتدريب المشرفين.", "فحص البنود"],
  ["نتيجة الفحص", "أولوية عالية • سعر الكرسي مفقود. تكلفة الشاشتين ١٠٬٠٠٠ ريال. أضف سعر الوحدة لإكمال التقدير.", "تحديد ٢٥٠ ريالًا للكرسي"],
  ["الملخص التنفيذي", "الشاشات ١٠٬٠٠٠ ريال والكراسي ١٠٬٠٠٠ ريال. إجمالي التقدير ٢٠٬٠٠٠ ريال. اكتملت أسعار البندين.", "إرسال لمكتب المشاريع"],
  ["مكتب المشاريع", "تمت مراجعة النطاق والمدة. الكراسة جاهزة للإسناد إلى أخصائي المشتريات.", "إسناد للمشتريات"],
  ["مراجعة المشتريات", "تطابقت الكميات مع احتياج القاعتين. التقدير لكل قاعة ١٠٬٠٠٠ ريال.", "رفع للاعتماد"],
  ["قرار الجهة", "تمت مراجعة الكراسة ومرفقاتها. بانتظار قرار الاعتماد النهائي.", "اعتماد الكراسة"],
  ["تم الاعتماد التجريبي", "اكتملت دورة الكراسة بقيمة تقديرية ٢٠٬٠٠٠ ريال. لم تُحفظ أي بيانات أو تُرسل لأي جهة.", "إعادة العرض"],
];

export function Impact({ count }: { count: number }) {
  const [manual, setManual] = useState("8");
  const [assisted, setAssisted] = useState("5");
  const [step, setStep] = useState<number | null>(null);
  const valid = manual !== "" && assisted !== "" && +manual > 0 && +assisted >= 0 && Number.isFinite(+manual);
  const saved = +manual - +assisted;
  const format = (value: number) => value.toLocaleString("ar-SA", { maximumFractionDigits: 1 });

  return <section className="impact-panel">
    <div className="impact-row">
      <div><h2>توفير وقت العمل المتوقع</h2>
        <p>تقدير افتراضي على أساس {manual || "—"} ساعات يدويًا مقابل {assisted || "—"} بالمنصة لكل كراسة محفوظة ({count}).</p>
      </div>
      <strong aria-live="polite">{!valid ? "راجع الساعات" : !count ? "لا توجد كراسات محفوظة" : saved < 0 ? "زيادة متوقعة بمقدار " + format(-saved * count) + " ساعة" : format(saved * count) + " ساعة توفير • " + format(saved / +manual * 100) + "٪ من الجهد الزمني"}</strong>
      <button type="button" className="button button-secondary" aria-expanded={step !== null} onClick={() => setStep(step === null ? 0 : null)}>{step === null ? "جرّب دورة الكراسة" : "إغلاق العرض"}</button>
    </div>
    <details><summary>تعديل افتراضات الحساب</summary>
      <div className="impact-row">
        <label>ساعات العمل اليدوي <input type="number" min="0.01" step="any" value={manual} onChange={e => setManual(e.target.value)} /></label>
        <label>ساعات العمل بالمنصة <input type="number" min="0" step="any" value={assisted} onChange={e => setAssisted(e.target.value)} /></label>
        <span>فرق الساعات × عدد الكراسات، باستثناء المسودة. الأرقام توضيحية وليست قياسات فعلية.</span>
      </div>
    </details>
    {step !== null && <div className="demo-stage">
      <div aria-live="polite">
        <small>محاكاة مستقلة • تجهيز قاعات التدريب • {step + 1} من {stages.length}</small>
        <progress value={step + 1} max={stages.length} aria-label="تقدم العرض" />
        <h2>{stages[step][0]}</h2><p>{stages[step][1]}</p>
      </div>
      <div className="impact-row">
        <button className="button button-primary" onClick={() => setStep((step + 1) % stages.length)}>{stages[step][2]}</button>
        {step > 0 && <button className="button button-secondary" onClick={() => setStep(step - 1)}>السابق</button>}
      </div>
    </div>}
  </section>;
}
