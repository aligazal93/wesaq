"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { WizardStepper } from "./wizard-stepper";

const contractTypes = ["توريد", "خدمات", "أعمال"] as const;
type ContractType = (typeof contractTypes)[number];

export function ProjectDetailsForm() {
  const router = useRouter();
  const [contractType, setContractType] = useState<ContractType>("توريد");

  return (
    <div className="new-booklet-page">
      <WizardStepper currentStep={1} />

      <div className="project-layout">
        <form className="project-form" id="project-details" onSubmit={(event) => { event.preventDefault(); router.push("/new-booklet/questions"); }}>
          <header className="form-heading">
            <h1>بيانات المشروع</h1>
            <p>اكتبي بيانات المشروع كما هي عندك. الحقول المعلّمة بـ * مطلوبة.</p>
          </header>

          <div className="fields-row">
            <FormField label="اسم المنافسة *">
              <input required placeholder="مثال: تجهيز قاعة التدريب ومركز العمليات" />
            </FormField>
            <FormField label="الإدارة الطالبة *">
              <select required defaultValue="">
                <option value="" disabled>اختاري الإدارة</option>
                <option>إدارة المشاريع</option>
                <option>إدارة تقنية المعلومات</option>
                <option>إدارة التشغيل</option>
              </select>
            </FormField>
          </div>

          <div className="fields-row">
            <FormField label="الميزانية التقديرية (ريال) *">
              <input required inputMode="numeric" placeholder="27,500,000" />
            </FormField>
            <FormField label="مدة التنفيذ *">
              <input required placeholder="6 أشهر" />
            </FormField>
          </div>

          <fieldset className="contract-field">
            <legend>نوع العقد *</legend>
            <div className="segmented-control">
              {contractTypes.map((type) => (
                <button
                  className={contractType === type ? "selected" : ""}
                  key={type}
                  onClick={() => setContractType(type)}
                  type="button"
                >
                  {type}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="fields-row">
            <FormField label="تاريخ البدء المتوقع">
              <input type="text" placeholder="yyyy-mm-dd" />
            </FormField>
            <FormField label="موقع التنفيذ">
              <input placeholder="مثال: المقر الرئيسي، الرياض" />
            </FormField>
          </div>

          <FormField label="وصف مختصر للاحتياج *">
            <textarea required placeholder="مثال: نجهز قاعة تدريب لـ 40 متدرب فيها شاشات تفاعلية وأجهزة، ومركز عمليات صغير فيه خوادم وشبكة وكاميرات." />
            <small>يستخدم المساعد هذا الوصف لبدء الأسئلة واقتراح البنود.</small>
          </FormField>
        </form>

        <aside className="assistant-help">
          <h2>يساعدك المساعد</h2>
          <ul>
            <li>نوع العقد يحدد آليات المحتوى المحلي المتاحة لاحقًا.</li>
            <li>الوصف المختصر يبني عليه المساعد أسئلته وجدول الكميات.</li>
            <li>الميزانية التقديرية تُقارن لاحقًا بالتكلفة التي يقدّرها المساعد.</li>
            <li>تقدرين تعدّلين أي حقل في أي وقت قبل الإرسال.</li>
          </ul>
        </aside>
      </div>

      <div className="form-actions">
        <button className="button button-primary" form="project-details" type="submit">متابعة إلى أسئلة المساعد</button>
        <Link className="button button-secondary" href="/">إلغاء</Link>
      </div>
    </div>
  );
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="form-field">
      <span>{label}</span>
      {children}
    </label>
  );
}
