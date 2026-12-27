"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SavedBooklet, loadSavedBooklet, updateBooklet } from "./saved-booklets";
const money = new Intl.NumberFormat("ar-SA", { maximumFractionDigits: 0 });
export function SavedBookletFile({ id }: { id: string }) {
  const router = useRouter();
  const [booklet, setBooklet] = useState<SavedBooklet | null>(null);
  useEffect(() => setBooklet(loadSavedBooklet(id)), [id]);
  if (!booklet) return <p>جارٍ تحميل ملف الكراسة…</p>;
  const current = booklet;
  const isProjectReview = booklet.stage === "project";
  function sendToPmo() {
    if (loadSavedBooklet(id)?.stage !== "project") return;
    const sent = updateBooklet(id, { stage: "pmo" });
    if (!sent) return;
    setBooklet(sent);
    router.push(`/booklets/${encodeURIComponent(id)}/review`);
  }
  function downloadCsv() {
    const rows = [["البند", "الكمية", "الوحدة", "المواصفات", "سعر الوحدة"], ...current.quantities.map((q, i) => [q.item, q.quantity, q.unit, q.specifications, String(current.cost.items[i]?.unitPrice || 0)])];
    const text = rows.map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", text], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${id}-quantities.csv`; anchor.click(); URL.revokeObjectURL(url);
  }
  return <div className="booklet-file-page">
    <header className="file-hero"><div><h1>{isProjectReview ? "مراجعة مدير المشروع" : "ملف الكراسة"}</h1><p>{isProjectReview ? "راجع بيانات الكراسة وجدول الكميات قبل الإرسال إلى مكتب إدارة المشاريع." : "النسخة المحفوظة التي أُرسلت إلى مسار المراجعة والموافقات."}</p></div><div><button className="button button-secondary" onClick={() => window.print()}>طباعة أو حفظ PDF</button><button className="button button-secondary" onClick={downloadCsv}>تنزيل جدول الكميات</button></div></header>
    {booklet.stage === "returned" && booklet.returnComment && <section className="file-card"><h2>تعليق الإعادة من {booklet.returnComment.from}</h2><p>{booklet.returnComment.text}</p></section>}
    <div className="file-overview"><div className="file-column"><section className="file-card competition-data"><h2>بيانات المنافسة</h2><dl><div><dt>اسم المنافسة</dt><dd>{booklet.project.projectName}</dd></div><div><dt>رقم الكراسة</dt><dd>{booklet.id}</dd></div><div><dt>الإدارة الطالبة</dt><dd>{booklet.project.department || "غير محددة"}</dd></div><div><dt>نوع العقد</dt><dd>{booklet.project.contractType}</dd></div><div><dt>التكلفة التقديرية</dt><dd>{money.format(booklet.total)} ريال</dd></div></dl></section></div><div className="file-column"><section className="file-card scope-brief"><h2>نطاق العمل</h2><p>{booklet.scope.sections[0]?.content || booklet.project.needDescription}</p><span>{booklet.quantities.length} بندًا · {booklet.scope.sections.length} أقسام نطاق</span></section></div></div>
    <section className="file-card matched-quantities"><h2>جدول الكميات المعتمد</h2><div className="file-table-wrap"><table><thead><tr><th>#</th><th>البند</th><th>الكمية</th><th>الوحدة</th><th>المواصفات</th><th>التكلفة</th></tr></thead><tbody>{booklet.quantities.map((row, i) => <tr key={row.id}><td>{i + 1}</td><td>{row.item}</td><td>{row.quantity}</td><td>{row.unit}</td><td>{row.specifications}</td><td>{money.format((booklet.cost.items[i]?.quantity || 0) * (booklet.cost.items[i]?.unitPrice || 0))}</td></tr>)}</tbody></table></div></section>
    {isProjectReview ? <button className="button button-primary" type="button" onClick={sendToPmo}>إرسال إلى PMO</button> : <Link className="button button-secondary" href={`/booklets/${id}/review`}>العودة للمراجعة</Link>}
  </div>;
}
