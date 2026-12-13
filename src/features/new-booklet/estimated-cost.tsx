import Link from "next/link";
import { WizardStepper } from "./wizard-stepper";

const costItems = [
  ["خوادم لمركز العمليات", "10", "1,650,000", "1.45M – 1.9M", "16,500,000", "7 عقود"],
  ["خدمات تركيب وتشغيل وتدريب", "1", "3,400,000", "2.8M – 4.1M", "3,400,000", "4 عقود"],
  ["موجهات شبكة لربط القاعات", "8", "310,000", "260K – 355K", "2,480,000", "9 عقود"],
  ["شاشات عرض تفاعلية للقاعة", "6", "120,000", "95K – 140K", "720,000", "12 عقدًا"],
  ["أجهزة حاسب مكتبي للمتدربين", "40", "7,500", "6.2K – 8.9K", "300,000", "21 عقدًا"],
  ["لوحات تفاعلية متعددة اللمس", "4", "65,000", "52K – 78K", "260,000", "3 عقود"],
  ["كاميرات مراقبة لمداخل المبنى", "24", "9,500", "8K – 11.5K", "228,000", "15 عقدًا"],
  ["بقية البنود (7 بنود)", "—", "—", "—", "2,214,000", "—"],
];

export function EstimatedCost() {
  return (
    <div className="new-booklet-page cost-page">
      <div className="scope-role-line"><i/><strong>دورك:</strong><span>راجع التكلفة التقديرية اللي حسبها المساعد.</span></div>
      <WizardStepper currentStep={5} />

      <section className="cost-summary">
        <article><span>التكلفة التقديرية</span><strong>26.1 مليون ريال</strong><small>النطاق المتوقع: 23.5 – 28.7 مليون</small></article>
        <article><span>الميزانية المعتمدة (EPMO)</span><strong>27.5 مليون ريال</strong><small className="budget-ok">ضمن الميزانية</small></article>
        <article className="threshold"><span>المسار</span><strong>25 مليون فأكثر</strong><small>تمر بسلسلة الموافقات والهيئة</small></article>
      </section>

      <section className="cost-card">
        <header><h1>تقدير سعر كل بند</h1><p>لكل بند بحثت المنصة عن بنود مشابهة في عقود سابقة بالمنطقة والوزارة، وتأخذ الوسيط والنطاق. الأسعار هنا استرشادية للمحاكاة.</p></header>
        <div className="cost-table-wrap">
          <table className="cost-table">
            <thead><tr><th>البند</th><th>الكمية</th><th>سعر الوحدة (الوسيط)</th><th>النطاق</th><th>الإجمالي</th><th>عقود مشابهة</th></tr></thead>
            <tbody>
              {costItems.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={index}>{index === 5 && cell !== "—" ? <span className={cell === "3 عقود" ? "contracts low" : "contracts"}>{cell}</span> : cell}</td>)}</tr>)}
              <tr className="cost-total"><td>الإجمالي التقديري</td><td></td><td></td><td></td><td>26,102,000</td><td></td></tr>
            </tbody>
          </table>
        </div>
        <p className="cost-warning"><strong>!</strong> بند «لوحات تفاعلية» مبني على 3 عقود فقط، فالتقدير أقل ثقة. راجعيه قبل الاعتماد.</p>
      </section>

      <div className="form-actions">
        <Link className="button button-primary" href="/new-booklet/booklet">متابعة إلى الكراسة الكاملة</Link>
        <Link className="button button-secondary" href="/new-booklet/library">رجوع</Link>
      </div>
    </div>
  );
}
