"use client";

import { useState } from "react";

const quantities = [
  ["1", "شاشات عرض تفاعلية للقاعة", "6 شاشة", "2161", "شاشات عرض", "720,000"],
  ["2", "أجهزة حاسب مكتبي للمتدربين", "40 جهاز", "2804", "أجهزة الحاسب المكتبي", "300,000"],
  ["3", "خوادم لمركز العمليات", "10 جهاز", "2810", "خادم الحاسوب", "16,500,000"],
  ["4", "موجهات شبكة لربط القاعات", "8 جهاز", "2811", "موجهات الشبكة", "2,480,000"],
  ["5", "كاميرات مراقبة لمداخل المبنى", "24 كاميرا", "2817", "كاميرات المراقبة", "228,000"],
];

export function BookletFile() {
  const [expanded, setExpanded] = useState(false);

  function downloadQuantities() {
    const header = ["#", "البند", "الكمية", "الرمز المعتمد", "المنتج في القائمة", "السعر التقديري"];
    const csv = [header, ...quantities].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "SIM-2027-031-quantities.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="booklet-file-page">
      <header className="file-hero">
        <div><h1>ملف الكراسة</h1><p>أهم ما في الكراسة في صفحة واحدة، وهو ما يُرسل للجهات الأخرى. النص الكامل متاح للتحقق.</p></div>
        <div>
          <button className="button button-secondary" onClick={() => window.print()} type="button">طباعة أو حفظ PDF</button>
          <button className="button button-secondary" onClick={downloadQuantities} type="button">تنزيل جدول الكميات</button>
        </div>
      </header>

      <div className="file-overview">
        <div className="file-column">
          <section className="file-card competition-data">
            <h2>بيانات المنافسة</h2>
            <dl>
              <div><dt>اسم المنافسة</dt><dd>تجهيزات قاعة التدريب ومركز العمليات</dd></div>
              <div><dt>رقم الكراسة</dt><dd>SIM-2027-031</dd></div>
              <div><dt>الإدارة الطالبة</dt><dd>إدارة التدريب والتطوير</dd></div>
              <div><dt>نوع العقد</dt><dd>توريد</dd></div>
              <div><dt>التكلفة التقديرية</dt><dd>26,102,000 ريال</dd></div>
            </dl>
          </section>
          <section className="file-card local-content">
            <h2>متطلبات المحتوى المحلي</h2>
            <dl>
              <div><dt>الآلية المقترحة</dt><dd>القائمة الإلزامية + التفضيل السعري</dd></div>
              <div><dt>الرموز الإلزامية</dt><dd>2161، 2804، 2810، 2811، 2817</dd></div>
              <div><dt>الملاحق المطلوبة</dt><dd>7 القائمة الإلزامية · 8 التفضيل السعري</dd></div>
            </dl>
            <p>مبرر تخفيض النسبة: لا يوجد مصنع وطني ينتج اللوحات التفاعلية بالمواصفة المطلوبة.</p>
          </section>
        </div>

        <div className="file-column">
          <section className="file-card scope-brief">
            <h2>نطاق العمل</h2>
            <p>توريد وتركيب وتشغيل تجهيزات قاعة تدريب لأربعين متدربًا، ومركز عمليات مصغّر يضم خوادم وتجهيزات شبكة وكاميرات مراقبة، مع التدريب وضمان سنتين.</p>
            <span>14 بندًا · 6 مدرجة في القائمة الإلزامية</span>
          </section>
          <section className="file-card guarantees">
            <h2>الضمانات والملاحق</h2>
            <dl>
              <div><dt>الضمان الابتدائي</dt><dd>1% من قيمة العرض</dd></div>
              <div><dt>الضمان النهائي</dt><dd>5% خلال 15 يوم عمل</dd></div>
              <div><dt>الغرامات</dt><dd>بحد أقصى 6% من قيمة العقد</dd></div>
              <div><dt>الملاحق المرفقة</dt><dd>1، 2، 3، 5، 7، 8</dd></div>
            </dl>
            <span>نتيجة الفحص: لا ملاحظات</span>
          </section>
        </div>
      </div>

      <section className="file-card matched-quantities">
        <h2>جدول الكميات بعد المطابقة</h2>
        <div className="file-table-wrap"><table><thead><tr><th>#</th><th>البند</th><th>الكمية</th><th>الرمز المعتمد</th><th>المنتج في القائمة</th><th>السعر التقديري</th></tr></thead><tbody>
          {quantities.map((row) => <tr key={row[0]}>{row.map((cell) => <td key={cell}>{cell}</td>)}</tr>)}
        </tbody></table></div>
        <button className="full-text-toggle" onClick={() => setExpanded((value) => !value)} type="button">نص الكراسة كاملًا حسب الأقسام (اختياري للتحقق) <span>{expanded ? "⌃" : "⌄"}</span></button>
        {expanded && <div className="full-booklet-text"><h3>نطاق العمل المفصل</h3><p>يلتزم المتعاقد بتوريد وتركيب وتشغيل جميع التجهيزات المحددة في جدول الكميات، وربطها بالشبكة القائمة واختبارها وتدريب المستخدمين عليها، مع تقديم ضمان شامل لمدة سنتين.</p></div>}
      </section>
    </div>
  );
}
