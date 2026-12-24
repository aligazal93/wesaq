"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { COST_KEY, QUANTITIES_KEY, SCOPE_KEY, loadAssistantAnswers, loadProjectDraft } from "./booklet-draft";
import { QuantityGenerationResult, QuantityItem } from "./quantity-data";
import { WizardStepper } from "./wizard-stepper";
import { loadSelectedProjectItems } from "./selected-project-items";
import { loadImportDetails, loadImportedCost, persistImportedQuantities, type ImportDetails } from "./imported-draft";
import { duplicateRows, hasProcurementBrand, locationNeedsReview, neutralDescription } from "./imported-procurement";
import { readNonnegativeNumber } from "./old-booklet-data";
import { SuggestionPreview } from "./suggestion-preview";

const statusLabels = { suggested: "مقترح", confirmed: "تمت مراجعته", "needs-review": "يحتاج مراجعتك" } as const;

type Proposal = { title: string; rows: QuantityItem[]; after: string; merge: boolean };

function blankItem(): QuantityItem {
  return { id: crypto.randomUUID(), item: "", quantity: "", unit: "وحدة", specifications: "", source: "إضافة الموظف", status: "needs-review", mandatoryStatus: "not-listed" };
}

export function QuantityTable() {
  const [items, setItems] = useState<QuantityItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [imported, setImported] = useState<ImportDetails | null>(null);
  const [proposal, setProposal] = useState<Proposal | null>(null);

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

  useEffect(() => { setImported(loadImportDetails()); void generate(); }, []);

  function persist(next: QuantityItem[]) {
    if (imported) {
      saveImportedRows(next, imported);
      return;
    }
    setItems(next);
    localStorage.setItem(QUANTITIES_KEY, JSON.stringify(next));
    localStorage.removeItem(SCOPE_KEY);
    localStorage.removeItem(COST_KEY);
  }

  function saveImportedRows(next: QuantityItem[], details: ImportDetails, cost = loadImportedCost()) {
    try {
      persistImportedQuantities(next, cost, details);
      setItems(next);
      setImported(details);
      setNotice("");
      return true;
    } catch {
      setNotice("تعذر حفظ التعديل في المسودة. حاول مرة أخرى.");
      return false;
    }
  }

  function proposeNeutral(row: QuantityItem) {
    setEditingId(null);
    const item = hasProcurementBrand({ ...row, specifications: "" }) ? neutralDescription(row.item) : row.item;
    const specs = hasProcurementBrand({ ...row, item: "" }) ? neutralDescription(row.specifications) : row.specifications;
    setProposal({ title: "صياغة محايدة", rows: [row], after: `${item}\n${specs}`.trimEnd(), merge: false });
  }

  function proposeMerge(rows: QuantityItem[]) {
    const quantities = rows.map((row) => readNonnegativeNumber(row.quantity));
    const cost = loadImportedCost();
    const prices = rows.map((row) => cost.items.find((item) => item.id === row.id)?.unitPrice ?? 0);
    if (quantities.some((qty) => qty === undefined) || prices.some((price) => price !== prices[0])) {
      setNotice("راجع الكميات ووحّد أسعار الوحدات قبل دمج البنود المتكررة.");
      return;
    }
    const total = quantities.reduce<number>((sum, qty) => sum + (qty ?? 0), 0);
    setEditingId(null);
    setProposal({ title: "دمج البنود المتكررة", rows, after: String(total), merge: true });
  }

  function acceptProposal() {
    if (!proposal || !imported) return;
    const [first] = proposal.rows;
    const ids = new Set(proposal.rows.map((row) => row.id));
    const cost = loadImportedCost();
    const before = items.flatMap((row, position) => ids.has(row.id) ? [{ row, position, cost: cost.items.find((price) => price.id === row.id) }] : []);
    const quantity = proposal.merge ? readNonnegativeNumber(proposal.after) : undefined;
    if (proposal.merge && (quantity === undefined || quantity <= 0)) {
      setNotice("أدخل كمية صالحة بعد الدمج.");
      return;
    }
    const [item, ...specifications] = proposal.after.split("\n");
    if (!proposal.merge && !item.trim()) {
      setNotice("أدخل اسم البند في السطر الأول.");
      return;
    }
    const updated: QuantityItem = proposal.merge
      ? { ...first, quantity: String(quantity), status: "confirmed" }
      : { ...first, item: item.trim(), specifications: specifications.join("\n").trim(), status: "confirmed" };
    const details = { ...imported, changes: [...imported.changes, { label: proposal.title, before, itemId: first.id }] };
    const next = items.flatMap((row) => row.id === first.id ? [updated] : ids.has(row.id) ? [] : [row]);
    if (saveImportedRows(next, details, cost)) setProposal(null);
  }

  function undo(id: string) {
    if (!imported) return;
    const index = imported.changes.findLastIndex((change) => change.itemId === id);
    if (index < 0) return;
    const change = imported.changes[index];
    const rows = items.filter((row) => row.id !== id);
    const cost = loadImportedCost();
    for (const { row, position, cost: previousCost } of change.before) {
      rows.splice(position, 0, row);
      if (previousCost && !cost.items.some((price) => price.id === row.id)) cost.items.push(previousCost);
    }
    saveImportedRows(rows, { ...imported, changes: imported.changes.filter((_, i) => i !== index) }, cost);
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
        <div><h1>جدول الكميات المقترح</h1><p>{imported ? "راجع البنود المستوردة ومطابقتها للقائمة الإلزامية." : "تم بناؤه من بيانات المشروع وإجابات المساعد، ويمكنك تعديل أي بند أو حذفه."}</p></div>
        <div><span className="summary-pill total">{items.length} بندًا</span><span className="summary-pill danger">{items.filter((row) => row.status === "needs-review").length} يحتاج مراجعتك</span></div>
      </header>

      {notice && <div className="quantity-ai-notice">✦ {notice}</div>}
      {imported && !loading && <ImportedProcurementAlerts items={items} onNeutral={proposeNeutral} onMerge={proposeMerge} disabled={Boolean(proposal)} />}
      {proposal && <SuggestionPreview
        title={proposal.title}
        before={proposal.rows.map((row) => [row.item, row.specifications, `${row.quantity} ${row.unit}`].filter(Boolean).join(" · ")).join("\n")}
        after={proposal.after}
        onEdit={(after) => setProposal({ ...proposal, after })}
        onAccept={acceptProposal}
        onDiscard={() => setProposal(null)}
      />}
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
                <td><div className="quantity-row-actions"><button disabled={Boolean(proposal)} type="button" onClick={() => setEditingId(editing ? null : row.id)}>{editing ? "حفظ" : "تعديل"}</button><button disabled={Boolean(proposal)} className="delete" type="button" onClick={() => remove(row.id)}>حذف</button></div>
                  {imported?.changes.some((change) => change.itemId === row.id) && <div className="quantity-row-actions"><small className="imported-price">✎ عُدّل</small><button disabled={Boolean(proposal)} type="button" onClick={() => undo(row.id)}>تراجع</button></div>}
                </td>
              </tr>;
            })}</tbody>
          </table></div>
          {!items.length && <div className="quantity-empty">لم تُستخرج أصناف من الإجابات. أضف بندًا أو ارجع لتوضيح الأصناف والكميات.</div>}
          <div className="quantity-add"><button className="button button-secondary" disabled={Boolean(proposal)} onClick={add} type="button">+ إضافة بند</button>{!imported && <button className="button button-secondary" onClick={() => void generate(true)} type="button">إعادة بناء الجدول من الإجابات</button>}</div>
        </section>
      )}
      {Boolean(imported?.changes.length) && <details className="quantity-card"><summary>سجل تعديلاتي</summary><ul>{imported?.changes.map((change, index) => <li key={`${change.itemId}-${index}`}>{change.label} · {change.before[0]?.row.item}</li>)}</ul></details>}
      <div className="form-actions"><Link className={`button ${items.length && items.every((item) => item.item.trim() && item.quantity.trim() && item.unit.trim()) ? "button-primary" : "button-disabled"}`} aria-disabled={!items.length || items.some((item) => !item.item.trim() || !item.quantity.trim() || !item.unit.trim())} href={items.length && items.every((item) => item.item.trim() && item.quantity.trim() && item.unit.trim()) ? "/new-booklet/scope" : "#"}>متابعة إلى نطاق العمل</Link><Link className="button button-secondary" href="/new-booklet/questions">رجوع</Link></div>
    </div>
  );
}

function ImportedProcurementAlerts({ items, onNeutral, onMerge, disabled }: {
  items: QuantityItem[]; onNeutral: (row: QuantityItem) => void; onMerge: (rows: QuantityItem[]) => void; disabled: boolean;
}) {
  const location = loadProjectDraft().location;
  const locationAlert = locationNeedsReview(location);
  const branded = items.filter(hasProcurementBrand);
  const duplicates = duplicateRows(items);
  if (!locationAlert && !branded.length && !duplicates.length) return null;
  return <section className="quantity-card procurement-import-alert" aria-labelledby="procurement-import-title">
    <h2 id="procurement-import-title">تنبيه من إدارة المشتريات</h2>
    {branded.map((row) => <div key={row.id}><p>راجع العلامة التجارية في «{row.item}».</p><button className="button button-secondary" disabled={disabled} onClick={() => onNeutral(row)} type="button">صياغة محايدة</button></div>)}
    {duplicates.map((rows) => <div key={rows[0].id}><p>بنود متكررة في الجدول: «{rows[0].item}» ({rows.length}).</p><button className="button button-secondary" disabled={disabled} onClick={() => onMerge(rows)} type="button">اقتراح دمج</button></div>)}
    {locationAlert && <div><p>أدخل موقع تنفيذ المشروع الجديد بتفاصيل المبنى أو الحي أو الشارع.</p><Link className="button button-secondary" href="/new-booklet/details">تعديل موقع التنفيذ</Link></div>}
  </section>;
}
