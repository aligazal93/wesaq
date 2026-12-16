"use client";

import { useEffect, useState } from "react";
import { loadSelectedProjectItems, saveSelectedProjectItems, SelectedProjectItem } from "./selected-project-items";

type Match = { code: string; officialName: string; sector: string; description: string; score: number; reason?: string };

export function MandatoryItemPicker({ onComplete }: { onComplete: (summary: string) => void }) {
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState<Match[]>([]);
  const [items, setItems] = useState<SelectedProjectItem[]>(() => loadSelectedProjectItems());
  const [searching, setSearching] = useState(false);
  const [meaning, setMeaning] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    const clean = query.trim();
    if (clean.length < 2) { setMatches([]); return; }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearching(true); setNote("");
      try {
        const response = await fetch(`/api/mandatory-list/search?q=${encodeURIComponent(clean)}&limit=8`, { signal: controller.signal });
        const data = await response.json() as { matches?: Match[] };
        setMatches(data.matches || []);
      } catch (error) { if ((error as Error).name !== "AbortError") setNote("تعذر البحث الآن."); }
      finally { setSearching(false); }
    }, 250);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [query]);

  function persist(next: SelectedProjectItem[]) { setItems(next); saveSelectedProjectItems(next); }

  function selectMatch(match: Match) {
    if (items.some((item) => item.mandatoryCode === match.code)) { setNote("هذا البند مضاف بالفعل."); return; }
    persist([...items, {
      id: crypto.randomUUID(), enteredName: query.trim(), officialName: match.officialName,
      mandatoryCode: match.code, sector: match.sector, quantity: "", unit: "وحدة",
      matchScore: match.score, matchReason: match.reason || "مطابقة مباشرة مع القائمة الإلزامية",
      mandatoryStatus: "listed",
    }]);
    setQuery(""); setMatches([]); setNote("");
  }

  function addUnlisted() {
    const name = query.trim();
    if (!name) return;
    persist([...items, {
      id: crypto.randomUUID(), enteredName: name, officialName: name, mandatoryCode: "", sector: "",
      quantity: "", unit: "وحدة", matchScore: 0,
      matchReason: "أضافه مدير المشروع كنص حر ولم يربطه ببند من القائمة الإلزامية.", mandatoryStatus: "not-listed",
    }]);
    setQuery(""); setMatches([]); setNote("");
  }

  async function meaningSearch() {
    const clean = query.trim();
    if (clean.length < 2) return;
    setMeaning(true); setNote("");
    try {
      const response = await fetch("/api/mandatory-list/search", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query: clean }),
      });
      const data = await response.json() as { matches?: Match[]; status?: string; note?: string };
      setMatches(data.matches || []);
      setNote(data.status === "not-listed" ? "لم نجد بندًا موثوقًا في القائمة. يمكنك إضافته كنص حر «غير مدرج»." : data.note || "هذه أقرب ثلاثة بنود بالمعنى؛ راجع السبب ثم اختر.");
    } catch { setNote("تعذر البحث بالمعنى الآن."); }
    finally { setMeaning(false); }
  }

  function update(id: string, field: "quantity" | "unit", value: string) {
    persist(items.map((item) => item.id === id ? { ...item, [field]: value } : item));
  }

  const incomplete = items.some((item) => !item.quantity.trim() || !item.unit.trim());
  const canComplete = items.length > 0 && !incomplete;

  return <div className="mandatory-picker">
    <div className="mandatory-search-row">
      <input aria-label="ابحث عن بند" onChange={(event) => setQuery(event.target.value)} placeholder="اكتب اسم البند، مثال: جهاز حاسب محمول" value={query} />
      <button disabled={meaning || query.trim().length < 2} onClick={() => void meaningSearch()} type="button">{meaning ? "جارٍ البحث…" : "ابحث بالمعنى ✦"}</button>
    </div>
    {searching && <p className="picker-note">جارٍ المطابقة مع القائمة الإلزامية…</p>}
    {!!matches.length && <div className="mandatory-results">{matches.map((match) => <button key={match.code} onClick={() => selectMatch(match)} type="button">
      <span><strong>{match.officialName}</strong><small>{match.code} · {match.sector}</small>{match.reason && <small>{match.reason}</small>}</span>
      <span className="mandatory-badge">منتج وطني إلزامي</span><b>{Math.round(match.score * 100)}%</b>
    </button>)}</div>}
    {query.trim() && <button className="add-unlisted" onClick={addUnlisted} type="button">+ إضافة «{query.trim()}» كبند غير مدرج</button>}
    {note && <p className="picker-note">{note}</p>}

    {!!items.length && <div className="selected-mandatory-items"><h3>البنود المختارة</h3>{items.map((item, index) => <div className="selected-mandatory-row" key={item.id}>
      <span className="selected-index">{index + 1}</span>
      <div className="selected-name"><strong>{item.officialName}</strong><small>{item.mandatoryStatus === "listed" ? `${item.mandatoryCode} · ${item.sector}` : "غير مدرج في القائمة الإلزامية"}</small></div>
      <input aria-label={`كمية ${item.officialName}`} inputMode="decimal" onChange={(event) => update(item.id, "quantity", event.target.value)} placeholder="الكمية" value={item.quantity} />
      <input aria-label={`وحدة ${item.officialName}`} onChange={(event) => update(item.id, "unit", event.target.value)} placeholder="الوحدة" value={item.unit} />
      <button className="remove-selected" onClick={() => persist(items.filter((row) => row.id !== item.id))} type="button">حذف</button>
    </div>)}</div>}
    <button className={`button ${canComplete ? "button-primary" : "button-disabled"}`} disabled={!canComplete} onClick={() => onComplete(items.map((item) => `${item.officialName} (${item.quantity} ${item.unit})`).join("، "))} type="button">تأكيد البنود والكميات</button>
    {incomplete && <p className="picker-note">أدخل الكمية والوحدة لكل بند قبل المتابعة.</p>}
  </div>;
}
