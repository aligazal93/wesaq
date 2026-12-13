import Link from "next/link";
import { WizardStepper } from "./wizard-stepper";

const bookletSections = [
  ["١", "المقدمة والتعريفات", "تعبّأ آليًا", "auto"], ["٢", "الأحكام العامة", "تعبّأ آليًا", "auto"], ["٣", "إعداد العروض", "تعبّأ آليًا", "auto"], ["٤", "تقديم العروض", "تعبّأ آليًا", "auto"], ["٥", "تقييم العروض", "يحتاج إدخالك", "input"], ["٦", "متطلبات التعاقد", "تعبّأ آليًا", "auto"], ["٧", "نطاق العمل المفصل", "صاغه المساعد", "ai"], ["٨", "المواصفات الفنية", "صاغه المساعد", "ai"], ["٩", "متطلبات المحتوى المحلي", "تكمله إدارة المنافسات", "neutral"], ["١٠", "الشروط الخاصة", "صاغه المساعد", "ai"], ["١١", "جدول الكميات", "صاغه المساعد", "ai"], ["١٢", "الملاحق", "يحتاج إدخالك", "input"],
];

export function FullBooklet() {
  return <div className="new-booklet-page full-booklet-page">
    <div className="scope-role-line"><i/><strong>دورك:</strong><span>راجع الكراسة، وكمّل الأقسام اللي تحتاج إدخالك.</span></div>
    <WizardStepper currentStep={4}/>
    <div className="full-booklet-layout">
      <aside className="booklet-sections"><header><h1>أقسام الكراسة</h1><p>حسب نموذج كراسة الشروط والمواصفات المعتمد من وزارة المالية</p><div><span>40 صفحة</span><span className="ready">38 جاهزة</span><span className="needs">2 تحتاج إدخالك</span></div></header>{bookletSections.map(([number,title,label,tone]) => <div className={`booklet-section-row ${number === "٧" ? "active" : ""}`} key={number}><div><span>{number}</span><strong>{title}</strong></div><small className={tone}>{tone === "ai" ? "✦ " : ""}{label}</small></div>)}<h3>تحميل</h3><div className="download-row"><button>Word</button><button className="pdf">PDF</button><button className="excel">Excel الكميات</button></div><p className="upload-hint">عندك كراسة جاهزة؟ ارفعيها والمساعد يفحصها بدل ما يكتبها.</p></aside>
      <section className="booklet-preview"><header><h2>معاينة: نطاق العمل المفصل</h2><span>صفحة 18 من 40</span></header><article><div className="paper-meta"><span>كراسة الشروط والمواصفات · توريد</span><b>SIM-2027-031</b></div><div className="paper-divider"/><h1>القسم السابع: نطاق العمل المفصل</h1><div className="paper-ai-badge">✦ صاغه المساعد من إجاباتك · راجعه</div><h2>٧.١ وصف المشروع</h2><p>توريد وتركيب وتشغيل تجهيزات قاعة تدريب تتسع لـ 40 متدربًا، ومركز بيانات مصغّر لدعم منصات التدريب، في المقر الرئيسي بالرياض.</p><h2>٧.٢ نطاق الأعمال</h2><p>يلتزم المتعاقد بتوريد جميع البنود الواردة في جدول الكميات وتركيبها وتشغيلها واختبارها، وتدريب منسوبي الجهة على استخدامها وتقديم الضمان والدعم الفني للمدة المحددة.</p><h2>٧.٣ المخرجات</h2><table><tbody><tr><th>المخرج</th><th>المرحلة</th><th>التكلفة</th></tr><tr><td>توريد أجهزة القاعة</td><td>الأولى</td><td>9,800,000</td></tr><tr><td>تجهيزات مركز البيانات</td><td>الأولى</td><td>12,400,000</td></tr><tr><td>التركيب والتشغيل والتدريب</td><td>الثانية</td><td>3,902,000</td></tr></tbody></table><span className="paper-end">—</span></article></section>
    </div>
    <div className="form-actions"><Link className="button button-primary" href="/new-booklet/review">متابعة إلى المراجعة والإرسال</Link><Link className="button button-secondary" href="/new-booklet/cost">رجوع</Link></div>
  </div>;
}
