"use client";
import Link from "next/link"; import { useEffect, useMemo, useState } from "react";
import { loadProjectDraft } from "./booklet-draft"; import { CostItem, CostResult } from "./cost-data"; import { QuantityItem } from "./quantity-data"; import { WizardStepper } from "./wizard-stepper";
import { loadImportDetails } from "./imported-draft";
import { PREVIOUS_BOOKLET_PRICE, readNonnegativeNumber } from "./old-booklet-data";
const COST_KEY="wesaq:new-booklet-cost"; const money=new Intl.NumberFormat("ar-SA",{maximumFractionDigits:0});
export function EstimatedCost(){
 const [result,setResult]=useState<CostResult>({items:[],mode:"manual"}); const [loading,setLoading]=useState(true); const project=useMemo(()=>typeof window==="undefined"?null:loadProjectDraft(),[]);
 const [imported, setImported] = useState<ReturnType<typeof loadImportDetails>>(null);
 async function generate(force=false){setLoading(true);try{const saved=!force&&localStorage.getItem(COST_KEY);if(saved){setResult(JSON.parse(saved));setLoading(false);return;}const quantities=JSON.parse(localStorage.getItem("wesaq:new-booklet-quantities")||"[]") as QuantityItem[];const scope=JSON.parse(localStorage.getItem("wesaq:new-booklet-scope")||"null");const response=await fetch("/api/ai/cost",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({project:loadProjectDraft(),quantities,scope})});const data=await response.json() as CostResult;setResult(data);localStorage.setItem(COST_KEY,JSON.stringify(data));}finally{setLoading(false)}}
 useEffect(()=>{setImported(loadImportDetails());void generate()},[]);function persist(items:CostItem[]){const next={...result,items};setResult(next);localStorage.setItem(COST_KEY,JSON.stringify(next))}
 function update(id:string,field:"quantity"|"unitPrice",value:string) {
   if (imported) {
     const amount = readNonnegativeNumber(value) ?? 0;
     persist(result.items.map((row) => row.id === id ? {
       ...row, [field]: amount,
       ...(field === "unitPrice" ? { importedPrice: false, basis: amount ? "سعر أدخله مدير المشروع" : "أدخل سعر الوحدة" } : {}),
     } : row));
     if (field === "quantity") {
       const quantities = JSON.parse(localStorage.getItem("wesaq:new-booklet-quantities") || "[]") as QuantityItem[];
       localStorage.setItem("wesaq:new-booklet-quantities", JSON.stringify(quantities.map((row) => row.id === id ? { ...row, quantity: value ? String(amount) : "" } : row)));
     }
     return;
   }
   persist(result.items.map(row=>row.id===id?{...row,[field]:Number(value)||0}:row));
 }
 function commitImportedEdit(event: React.FocusEvent<HTMLInputElement>, row: CostItem, field: "quantity" | "unitPrice") {
   const input = event.currentTarget;
   const previous = field === "unitPrice" && row.importedPrice ? String(row.unitPrice) : String(row[field] || "");
   const value = input.value.trim();
   if (value === previous) return;
   const amount = value ? readNonnegativeNumber(value) : 0;
   if (amount === undefined) { input.value = previous; return; }
   input.value = value ? String(amount) : "";
   update(row.id, field, input.value);
 }
 const total=result.items.reduce((sum,row)=>sum+row.quantity*row.unitPrice,0);const budget=Number(project?.estimatedBudget?.replace(/,/g,"")||0);
 const previousBudget = Boolean(imported?.originalBudget && project?.estimatedBudget === imported.originalBudget);
 return <div className="new-booklet-page cost-page"><div className="scope-role-line"><i/><strong>دورك:</strong><span>راجع أسعار الوحدات وعدّل أي تقدير قبل الاعتماد.</span></div><WizardStepper currentStep={6}/>
 {result.note&&<div className="quantity-ai-notice">✦ {result.note}</div>}<section className="cost-summary"><article><span>التكلفة التقديرية</span><strong>{money.format(total)} ريال</strong><small>محسوبة من الكميات وأسعار الوحدات</small></article><article><span>الميزانية المسجلة</span><strong className={previousBudget ? "imported-price" : undefined}>{budget?`${money.format(budget)} ريال`:"غير محددة"}</strong>{previousBudget && <small className="imported-price">{PREVIOUS_BOOKLET_PRICE}</small>}<small className={budget&&total>budget?"cost-over":"budget-ok"}>{budget?(total<=budget?"ضمن الميزانية":"تتجاوز الميزانية"):"تحتاج إدخالك"}</small></article><article className="threshold"><span>حالة التقدير</span><strong>{result.items.some(row=>row.unitPrice===0)?"غير مكتمل":"جاهز للمراجعة"}</strong><small>{result.items.filter(row=>row.confidence==="low").length} بنود منخفضة الثقة</small></article></section>
 <section className="cost-card"><header><h1>تقدير تكلفة البنود</h1><p>أدخل سعر الوحدة وفق عروض الأسعار أو بيانات العقود المعتمدة لدى الجهة.</p></header>{loading?<div className="quantity-loading">جارٍ تجهيز جدول التكلفة…</div>:<div className="cost-table-wrap"><table className="cost-table"><thead><tr><th>البند</th><th>الكمية</th><th>الوحدة</th><th>سعر الوحدة</th><th>الإجمالي</th><th>أساس التقدير</th></tr></thead><tbody>{result.items.map(row=><tr key={row.id}><td>{row.item}</td><td><input aria-label={`كمية ${row.item}`} inputMode={imported ? "decimal" : "numeric"} {...(imported ? { defaultValue: row.quantity || "", onBlur: (event: React.FocusEvent<HTMLInputElement>) => commitImportedEdit(event, row, "quantity") } : { value: row.quantity || "", onChange: (event: React.ChangeEvent<HTMLInputElement>) => update(row.id, "quantity", event.target.value) })}/></td><td>{row.unit}</td><td><input className={row.importedPrice ? "imported-price" : undefined} aria-label={`سعر وحدة ${row.item}`} inputMode={imported ? "decimal" : "numeric"} placeholder="أدخل السعر" {...(imported ? { defaultValue: row.importedPrice ? row.unitPrice : row.unitPrice || "", onBlur: (event: React.FocusEvent<HTMLInputElement>) => commitImportedEdit(event, row, "unitPrice") } : { value: row.unitPrice || "", onChange: (event: React.ChangeEvent<HTMLInputElement>) => update(row.id, "unitPrice", event.target.value) })}/>{row.importedPrice && <small className="imported-price">{PREVIOUS_BOOKLET_PRICE}</small>}</td><td>{money.format(row.quantity*row.unitPrice)}</td><td><span className={`cost-confidence ${row.confidence}`}>{row.confidence==="high"?"ثقة عالية":row.confidence==="medium"?"ثقة متوسطة":"يحتاج مراجعة"}</span><small>{row.importedPrice ? "سعر سابق" : row.basis}</small></td></tr>)}<tr className="cost-total"><td>الإجمالي التقديري</td><td/><td/><td/><td>{money.format(total)}</td><td/></tr></tbody></table></div>}{!imported && <button className="button button-secondary" onClick={()=>void generate(true)} type="button">إعادة تحميل البنود</button>}</section>
 <div className="form-actions"><Link className="button button-primary" href="/new-booklet/booklet">متابعة إلى الكراسة الكاملة</Link><Link className="button button-secondary" href="/new-booklet/library">رجوع</Link></div></div>}
