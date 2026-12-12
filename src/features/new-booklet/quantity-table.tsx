"use client";

import Link from "next/link";
import { useState } from "react";
import { WizardStepper } from "./wizard-stepper";

type QuantityItem = {
  id: number;
  item: string;
  quantity: string;
  code: string;
  mandatoryItem: string;
  status: "matched" | "corrected" | "confirm" | "unlisted" | "not-applicable";
};

const initialItems: QuantityItem[] = [
  { id: 1, item: "شاشات عرض تفاعلية للقاعة", quantity: "6 شاشة", code: "2161", mandatoryItem: "شاشات عرض", status: "matched" },
  { id: 2, item: "أجهزة حاسب مكتبي للمتدربين", quantity: "40 جهاز", code: "2804", mandatoryItem: "أجهزة الحاسب المكتبي", status: "matched" },
  { id: 3, item: "خوادم لمركز العمليات", quantity: "10 جهاز", code: "2810", mandatoryItem: "خادم الحاسوب", status: "corrected" },
  { id: 4, item: "موجهات شبكة لربط القاعات", quantity: "8 جهاز", code: "2811", mandatoryItem: "موجهات الشبكة", status: "matched" },
  { id: 5, item: "كاميرات مراقبة لمداخل المبنى", quantity: "24 كاميرا", code: "2817", mandatoryItem: "كاميرات المراقبة", status: "corrected" },
  { id: 6, item: "لوحات تفاعلية متعددة اللمس", quantity: "4 لوحة", code: "—", mandatoryItem: "أكثر من احتمال", status: "confirm" },
  { id: 7, item: "طاولات تدريب قابلة للطي", quantity: "20 طاولة", code: "—", mandatoryItem: "غير مدرج", status: "unlisted" },
  { id: 8, item: "خدمات تركيب وتشغيل وتدريب", quantity: "1 بند", code: "—", mandatoryItem: "خدمة", status: "not-applicable" },
];

const statusLabels: Record<QuantityItem["status"], string> = {
  matched: "مدرج",
  corrected: "صُحّح الرمز",
  confirm: "يحتاج تأكيدك",
  unlisted: "غير مدرج",
  "not-applicable": "لا ينطبق",
};

export function QuantityTable() {
  const [items, setItems] = useState(initialItems);
  const [resolution, setResolution] = useState("");

  function resolveAmbiguous(code: string, item: string, value: string) {
    setResolution(value);
    setItems((current) => current.map((row) => row.id === 6 ? { ...row, code, mandatoryItem: item, status: code === "—" ? "unlisted" : "matched" } : row));
  }

  return (
    <div className="new-booklet-page quantities-page">
      <WizardStepper currentStep={3} />

      <header className="quantity-summary">
        <h1>جدول الكميات المقترح</h1>
        <div>
          <span className="summary-pill total">14 بندًا</span>
          <span className="summary-pill success">6 مدرجة في القائمة الإلزامية</span>
          <span className="summary-pill warning">2 تصحيح رمز</span>
          <span className="summary-pill danger">1 يحتاج تأكيدك</span>
        </div>
      </header>

      <section className="quantity-card">
        <div className="quantity-table-wrap">
          <table className="quantity-table">
            <thead><tr><th>#</th><th>البند</th><th>الكمية</th><th>رمز اعتماد</th><th>المنتج في القائمة الإلزامية</th><th>الحالة</th></tr></thead>
            <tbody>
              {items.map((row) => (
                <tr className={`quantity-row row-${row.status}`} key={row.id}>
                  <td>{row.id}</td><td>{row.item}</td><td>{row.quantity}</td><td className="code-cell">{row.code}</td>
                  <td>{row.mandatoryItem}</td><td><span className={`quantity-status ${row.status}`}>{statusLabels[row.status]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="meaning-match">
          <div className="meaning-heading"><strong>هل تقصد؟ — البند 6: لوحات تفاعلية متعددة اللمس</strong><span>مطابقة بالمعنى</span></div>
          <div className="meaning-options">
            <button className={resolution === "2161" ? "selected" : ""} onClick={() => resolveAmbiguous("2161", "شاشات عرض", "2161")} type="button">2161 · شاشات عرض</button>
            <button className={resolution === "3221" ? "selected" : ""} onClick={() => resolveAmbiguous("3221", "ألواح الكتابة الإلكترونية", "3221")} type="button">3221 · ألواح الكتابة الإلكترونية</button>
            <button className={resolution === "none" ? "selected" : ""} onClick={() => resolveAmbiguous("—", "غير مدرج", "none")} type="button">ليس منها — غير مدرج</button>
          </div>
        </div>

        <div className="quantity-add"><button className="button button-secondary" type="button">+ إضافة بند</button></div>
      </section>

      <div className="form-actions">
        <Link className="button button-primary" href="/new-booklet/scope">متابعة إلى نطاق العمل</Link>
        <Link className="button button-secondary" href="/new-booklet/questions">رجوع</Link>
      </div>
    </div>
  );
}
