"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadAssistantAnswers, loadProjectDraft } from "./booklet-draft";
import { QuantityGenerationResult, QuantityItem } from "./quantity-data";
import { WizardStepper } from "./wizard-stepper";
import { loadSelectedProjectItems } from "./selected-project-items";

const QUANTITIES_KEY = "wesaq:new-booklet-quantities";
const statusLabels = { suggested: "مقترح", confirmed: "تمت مراجعته", "needs-review": "يحتاج مراجعتك" } as const;

function blankItem(): QuantityItem {
  return { id: crypto.randomUUID(), item: "", quantity: "", unit: "وحدة", specifications: "", source: "إضافة الموظف", status: "needs-review", mandatoryStatus: "not-listed" };
}

export function QuantityTable() {
  const [items, setItems] = useState<QuantityItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  async function generate(force = false) {
    setLoading(true); setNotice("");
    try {
      if (!force) {
        const saved = window.localStorage.getItem(QUANTITIES_KEY);
        if (saved) { setItems(JSON.parse(saved) as QuantityItem[]); setLoading(false); return; }
      }
      const response = await fetch("/api/ai/quantities", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project: loadProjectDraft(), answers: loadAssistantAnswers(), selectedItems: loadSelectedProjectItems() }),
      });
      if (!response.ok) throw new Error("تعذر إنشاء جدول الكميات");
      const result = await response.json() as QuantityGenerationResult;
      setItems(result.items);
      window.localStorage.setItem(QUANTITIES_KEY, JSON.stringify(result.items));
      setNotice(result.note || (result.mode === "ai" ? "تم إنشاء الجدول بالذكاء الاصطناعي من بيانات المشروع وإجاباتك." : "تم إنشاء مسودة أولية من إجاباتك."));
    } catch {
      setNotice("تعذر إنشاء الجدول الآن. يمكنك إضافة البنود يدويًا أو المحاولة مرة أخرى.");
    } finally { setLoading(false); }
  }

  useEffect(() => { void generate(); }, []);

  function persist(next: QuantityItem[]) {
    setItems(next); window.localStorage.setItem(QUANTITIES_KEY, JSON.stringify(next));
    window.localStorage.removeItem("wesaq:new-booklet-scope");
    window.localStorage.removeItem("wesaq:new-booklet-cost");
  }
  function update(id: string, field: keyof QuantityItem, value: string) {
    persist(items.map((row) => row.id === id ? { ...row, [field]: value, status: "confirmed" } : row));
  }
  function remove(id: string) {
    if (!window.confirm("هل تريد حذف هذا البند من جدول الكميات؟")) return;
    persist(items.filter((row) => row.id !== id));
  }
  function add() {
    const row = blankItem(); persist([...items, row]); setEditingId(row.id);
  }

  return (
    <div className="new-booklet-page quantities-page">
      <WizardStepper currentStep={3} />
      <header className="quantity-summary">
        <div><h1>جدول الكميات المقترح</h1><p>تم بناؤه من بيانات المشروع وإجابات المساعد، ويمكنك تعديل أي بند أو حذفه.</p></div>
        <div><span className="summary-pill total">{items.length} بندًا</span><span className="summary-pill danger">{items.filter((row) => row.status === "needs-review").length} يحتاج مراجعتك</span></div>
      </header>

      {notice && <div className="quantity-ai-notice">✦ {notice}</div>}
      {loading ? <section className="quantity-card quantity-loading">جارٍ تحليل الإجابات وإنشاء جدول الكميات…</section> : (
        <section className="quantity-card">
          <div className="quantity-table-wrap"><table className="quantity-table editable-quantity-table">
            <thead><tr><th>#</th><th>البند</th><th>الكمية</th><th>الوحدة</th><th>المواصفات المختصرة</th><th>الحالة</th><th>الإجراءات</th></tr></thead>
            <tbody>{items.map((row, index) => {
              const editing = editingId === row.id;
              return <tr className={`quantity-row row-${row.status}`} key={row.id}>
                <td>{index + 1}</td>
                <td>{editing ? <input aria-label="اسم البند" value={row.item} onChange={(event) => update(row.id, "item", event.target.value)} /> : <><strong>{row.item}</strong>{row.mandatoryStatus === "listed" ? <><small className="quantity-source">{row.mandatoryCode} · {row.sector}</small><span className="mandatory-badge">منتج وطني إلزامي</span></> : <span className="quantity-status unlisted">غير مدرج</span>}</>}</td>
                <td>{editing ? <input aria-label="الكمية" inputMode="numeric" value={row.quantity} onChange={(event) => update(row.id, "quantity", event.target.value)} /> : row.quantity || "—"}</td>
                <td>{editing ? <input aria-label="الوحدة" value={row.unit} onChange={(event) => update(row.id, "unit", event.target.value)} /> : row.unit}</td>
                <td>{editing ? <textarea aria-label="المواصفات" value={row.specifications} onChange={(event) => update(row.id, "specifications", event.target.value)} /> : row.specifications || "—"}<small className="quantity-source">المصدر: {row.source}</small></td>
                <td><span className={`quantity-status ${row.status}`}>{statusLabels[row.status]}</span></td>
                <td><div className="quantity-row-actions"><button type="button" onClick={() => setEditingId(editing ? null : row.id)}>{editing ? "حفظ" : "تعديل"}</button><button className="delete" type="button" onClick={() => remove(row.id)}>حذف</button></div></td>
              </tr>;
            })}</tbody>
          </table></div>
          {!items.length && <div className="quantity-empty">لم تُستخرج أصناف من الإجابات. أضف بندًا أو ارجع لتوضيح الأصناف والكميات.</div>}
          <div className="quantity-add"><button className="button button-secondary" onClick={add} type="button">+ إضافة بند</button><button className="button button-secondary" onClick={() => void generate(true)} type="button">إعادة بناء الجدول من الإجابات</button></div>
        </section>
      )}
      <div className="form-actions"><Link className={`button ${items.length && items.every((item) => item.item.trim() && item.quantity.trim() && item.unit.trim()) ? "button-primary" : "button-disabled"}`} aria-disabled={!items.length || items.some((item) => !item.item.trim() || !item.quantity.trim() || !item.unit.trim())} href={items.length && items.every((item) => item.item.trim() && item.quantity.trim() && item.unit.trim()) ? "/new-booklet/scope" : "#"}>متابعة إلى نطاق العمل</Link><Link className="button button-secondary" href="/new-booklet/questions">رجوع</Link></div>
    </div>
  );
}
