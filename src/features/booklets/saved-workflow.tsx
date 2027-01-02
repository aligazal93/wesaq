"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SavedBooklet, SavedBookletStage, loadSavedBooklet, loadSavedBooklets, updateBooklet } from "./saved-booklets";
import { evaluateLocalContent } from "./local-content-rules";
import { readNonnegativeNumber } from "@/features/new-booklet/old-booklet-data";
import { brandApprovalWarning, containsProcurementBrand, hasProcurementBrand, neutralDescription } from "@/features/new-booklet/imported-procurement";
import { SuggestionPreview } from "@/features/new-booklet/suggestion-preview";
const money=new Intl.NumberFormat("ar-SA",{maximumFractionDigits:0});
const staff=[["أمل الشمري","خدمات","متاح","3"],["ماجد الشهري","أثاث ومستلزمات","متاح","3"],["عبدالله السالم","توريد تقني","متاح","4"],["هيفاء الزهراني","خدمات","في إجازة","1"],["تركي العنزي","توريد تقني","في إجازة","2"],["ريم الدوسري","توريد تقني","متاح","2"],["لمي الغامدي","أعمال","متاح","5"],["خالد المطيري","خدمات","متاح","6"]];
function recommendedEmployee(booklet:SavedBooklet){const wanted=booklet.project.contractType==="توريد"?"توريد":booklet.project.contractType;return [...staff].filter(row=>row[2]==="متاح").sort((a,b)=>{const aFit=a[1].includes(wanted)?0:1;const bFit=b[1].includes(wanted)?0:1;return aFit-bFit||Number(a[3])-Number(b[3])})[0]?.[0]||staff[0][0]}
function duplicateResult(booklet:SavedBooklet){const words=(value:string)=>new Set(value.toLowerCase().replace(/[^\u0600-\u06ffa-z0-9]+/g," ").split(" ").filter(word=>word.length>2));const current=words([booklet.project.projectName,booklet.project.needDescription,...booklet.quantities.map(item=>item.item)].join(" "));let best:{booklet:SavedBooklet;score:number}|null=null;for(const other of loadSavedBooklets().filter(item=>item.id!==booklet.id)){const candidate=words([other.project.projectName,other.project.needDescription,...other.quantities.map(item=>item.item)].join(" "));let common=0;current.forEach(word=>{if(candidate.has(word))common+=1});const score=current.size||candidate.size?common/Math.max(current.size,candidate.size):0;if(!best||score>best.score)best={booklet:other,score}}return best}
export function SavedWorkflow({id,stage}:{id:string;stage:SavedBookletStage}){
 const router=useRouter();
 const [booklet,setBooklet]=useState<SavedBooklet|null>(null);
 const [comment,setComment]=useState("");
 const [selected,setSelected]=useState("");
 const [additionalPreference,setAdditionalPreference]=useState<boolean|undefined>(undefined);
 const [selectedMechanismIds,setSelectedMechanismIds]=useState<string[]>([]);
 const [customMechanism,setCustomMechanism]=useState("");
 const [analysisLoading,setAnalysisLoading]=useState(false);
 const [analysisError,setAnalysisError]=useState("");
 const [returnError,setReturnError]=useState("");
 const [brandDraft,setBrandDraft]=useState<{id:string; after:string}|null>(null);
 const [brandError,setBrandError]=useState("");

 useEffect(()=>{
  const saved=loadSavedBooklet(id);
  if (saved?.stage === "project") {
    router.replace(`/booklets/${encodeURIComponent(id)}/file`);
    return;
  }
  setBooklet(saved);
  setBrandDraft(null);
  setBrandError("");
  if(saved?.localContentDecision?.additionalPreference!==undefined)setAdditionalPreference(saved.localContentDecision.additionalPreference);
  setSelectedMechanismIds(saved?.localContentDecision?.selectedMechanismIds||saved?.localContentDecision?.mechanisms.filter(rule=>rule.status==="applies").map(rule=>rule.id)||[]);
  setCustomMechanism(saved?.localContentDecision?.customMechanism||"");
  if(saved&&stage==="assignment")setSelected(recommendedEmployee(saved));
  if(saved?.stage==="approved"&&stage==="authority") router.replace(`/tracking?booklet=${encodeURIComponent(id)}`);
 },[id,router,stage]);

 async function generateAnalysis(current:SavedBooklet){
  setAnalysisLoading(true); setAnalysisError("");
  try{
   const response=await fetch("/api/ai/workflow-review",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({booklet:current})});
   if(!response.ok) throw new Error("تعذر تحليل بيانات الكراسة");
   const workflowAnalysis=await response.json() as SavedBooklet["workflowAnalysis"];
   if(!workflowAnalysis) throw new Error("لم يرجع التحليل بيانات صالحة");
   const saved=updateBooklet(id,{workflowAnalysis}); if(saved)setBooklet(saved);
  }catch(error){setAnalysisError(error instanceof Error?error.message:"تعذر تحليل بيانات الكراسة");}
  finally{setAnalysisLoading(false);}
 }

 useEffect(()=>{
  if(stage!=="authority"||!booklet||booklet.workflowAnalysis||analysisLoading)return;
  void generateAnalysis(booklet);
 // The booklet id and saved analysis are the only values that should trigger generation.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[stage,booklet?.id,booklet?.workflowAnalysis]);

 if(!booklet)return <section className="workflow-card"><h1>جارٍ تحميل الكراسة…</h1><p>إذا لم تظهر البيانات، ارجع إلى كراساتي واختر الكراسة مرة أخرى.</p><Link className="button button-secondary" href="/booklets">العودة إلى كراساتي</Link></section>;
 const localContent=evaluateLocalContent(booklet.project,booklet.total,booklet.quantities,additionalPreference);
 const duplicate=stage==="pmo"?duplicateResult(booklet):null;
 const similarBooklet = duplicate && duplicate.score >= 0.2 ? duplicate.booklet : null;
 const recommended=recommendedEmployee(booklet);
 const brandedRows = booklet.quantities
  .map((row, index) => ({ row, no: index + 1 }))
  .filter(({ row }) => hasProcurementBrand(row));
 const selectedBrand = brandedRows.find(({ row }) => row.id === brandDraft?.id);

 function saveNeutralDraft() {
  if (!booklet || !brandDraft || !selectedBrand) return;
  const [name, ...specifications] = brandDraft.after.split("\n");
  const item = name.trim();
  if (!item) {
   setBrandError("أدخل اسم البند في السطر الأول.");
   return;
  }
  const current = loadSavedBooklet(id);
  if (!current || current.stage !== "procurement") {
   setBrandError("تعذر حفظ التعديل. أعد فتح الكراسة وحاول مرة أخرى.");
   return;
  }
  const quantities = current.quantities.map((row) => row.id === brandDraft.id
   ? { ...row, item, specifications: specifications.join("\n").trim(), status: "confirmed" as const }
   : row);
  try {
   const saved = updateBooklet(id, { quantities, workflowAnalysis: undefined });
   if (!saved) throw new Error();
   setBooklet(saved);
   setBrandDraft(null);
   setBrandError("");
  } catch {
   setBrandError("تعذر حفظ التعديل. حاول مرة أخرى.");
  }
 }

 function move(next:SavedBookletStage,path:string,extra:Partial<SavedBooklet>={}){const saved=updateBooklet(id,{stage:next,...extra});if(saved)setBooklet(saved);router.push(`/booklets/${id}/${path}`)}
 function acceptRate(){
  const analysis=booklet?.workflowAnalysis;
  if(!analysis)return;
  const approvedAt=new Date().toISOString();
  const saved=updateBooklet(id,{stage:"approved",approvedAt});
  if(saved)setBooklet(saved);
  router.push(`/tracking?booklet=${encodeURIComponent(id)}`);
 }
 function approveCurrentStep(){const next=Math.min(3,(booklet?.approvalStep||0)+1);const saved=updateBooklet(id,{approvalStep:next});if(saved)setBooklet(saved)}
 function returnForRevision(){
  const text = comment.trim();
  if(!text){setReturnError("اكتب سبب الإعادة أو الملاحظات المطلوبة أولًا.");return;}
  setReturnError("");
  const from = stage === "procurement" ? "إدارة المشتريات" : stage === "pmo" ? "مكتب إدارة المشاريع" : "جهة الموافقة";
  const saved = updateBooklet(id, { stage: "returned", returnComment: { from, text } });
  if(saved)setBooklet(saved);
  router.push(`/booklets/${id}/file`);
 }
 function approveProcurement(){
  if(!booklet)return;
  if(!selectedMechanismIds.length&&!customMechanism.trim())return;
  if(brandedRows.length && !window.confirm(brandApprovalWarning))return;
  const decidedAt=new Date().toISOString();
  const chosenMechanisms=localContent.mechanisms.filter(rule=>selectedMechanismIds.includes(rule.id));
  const annexes=[...localContent.annexes];
  if(selectedMechanismIds.includes("weight"))annexes.push("الشروط والأحكام لآلية وزن المحتوى المحلي في التقييم المالي (مستوى المنشأة)");
  if(selectedMechanismIds.includes("minimum"))annexes.push("الشروط والأحكام لآلية الحد الأدنى المطلوب للمحتوى المحلي");
  const localContentDecision={mechanisms:chosenMechanisms,annexes,additionalPreference,selectedMechanismIds,customMechanism:customMechanism.trim()||undefined,decidedAt};
  if(localContent.highValue)move("authority","approvals",{localContentDecision});
  else {const saved=updateBooklet(id,{stage:"approved",localContentDecision,approvedAt:decidedAt});if(saved)setBooklet(saved);router.push(`/tracking?booklet=${encodeURIComponent(id)}`)}
 }
 return <div className="saved-workflow"><div className="workflow-role"><i/><strong>دورك:</strong><span>{stage==="pmo"?"راجع الملخص وكشف التكرار، ثم وافق أو أعد مع تعليق.":stage==="assignment"?"اختر الموظف المناسب، وأسند له الكراسة.":stage==="procurement"?"اعتمد آلية المحتوى المحلي، وقرر الإرسال أو الإعادة.":"تابع الموافقات، ووافق أو أعد الكراسة مع تعليق."}</span></div><DynamicCase booklet={booklet} waiting={stage==="pmo"?"بانتظار: مكتب إدارة المشاريع (PMO)":stage==="assignment"?"بانتظار: مدير إدارة المشتريات":stage==="procurement"?"بانتظار: موظف المشتريات":stage==="authority"?"بانتظار: هيئة كفاءة الإنفاق والمشروعات الحكومية":"قيد المعالجة"}/>
 {booklet.reviewNote && (stage === "pmo" || stage === "procurement") && <section className="workflow-card"><h2>ملاحظات مدير المشروع</h2><p>{booklet.reviewNote}</p></section>}
 {stage === "procurement" && brandedRows.length > 0 && <section className="quantity-card procurement-import-alert">
  <h2>باقي علامات تجارية في البنود {brandedRows.map(({ no }) => no).join("، ")}</h2>
  {brandedRows.map(({ row, no }) => <div key={row.id}>
   <p>البند {no} · {row.item}</p>
   <button className="button button-secondary" type="button" disabled={Boolean(selectedBrand)} onClick={() => {
    const item = containsProcurementBrand(row.item) ? neutralDescription(row.item) : row.item;
    const specs = containsProcurementBrand(row.specifications) ? neutralDescription(row.specifications) : row.specifications;
    setBrandDraft({ id: row.id, after: `${item}\n${specs}`.trimEnd() });
   }}>صياغة محايدة</button>
  </div>)}
 </section>}
 {stage === "procurement" && selectedBrand && brandDraft && <>
  <SuggestionPreview title={`صياغة محايدة للبند ${selectedBrand.no}`}
   before={[selectedBrand.row.item, selectedBrand.row.specifications].filter(Boolean).join("\n")}
   after={brandDraft.after}
   onEdit={(after) => { setBrandDraft({ ...brandDraft, after }); setBrandError(""); }}
   onAccept={saveNeutralDraft}
   onDiscard={() => { setBrandDraft(null); setBrandError(""); }} />
  {brandError && <p role="alert">{brandError}</p>}
 </>}
 {stage === "pmo" && <>
  {similarBooklet && <SimilarBookletAlert booklet={similarBooklet} />}
  <div className="pmo-review-layout">
   <div className="pmo-insights">
    <section className="workflow-card">
     <h2>ملاحظة المراجعة <small>(مطلوبة عند الإعادة)</small></h2>
     <textarea value={comment} onChange={(event) => setComment(event.target.value)} placeholder="اكتب تعليق المراجعة…" />
    </section>
    <div className="workflow-actions">
     <button className="button send-button" onClick={() => move("assignment", "assignment")}>موافقة وإرسال للمشتريات</button>
     <button className="button return-button" disabled={!comment.trim()} onClick={returnForRevision}>إعادة لمدير المشروع</button>
    </div>
   </div>
   <SmartSummary booklet={booklet} />
  </div>
 </>}
 {stage==="assignment"&&<div className="procurement-stage"><section className="value-routing"><h2>التوجيه حسب القيمة</h2><p>التكلفة التقديرية {money.format(booklet.total)} ريال</p><span>{booklet.total>=25000000?"عالية القيمة: تمر بسلسلة الموافقات والهيئة":"تتبع مسار الموافقات الداخلي ولا تُرسل للهيئة"}</span></section><section className="staff-section"><h2>إسناد الكراسة لموظف</h2><p>الاقتراح محسوب من التخصص والتوفر وعدد المنافسات الحالية.</p><div className="staff-grid">{staff.map(([name,role,status,count],i)=>{const unavailable=status!=="متاح";return <article className={`${selected===name?"selected":""} ${unavailable?"unavailable":""}`} key={name}><span className="staff-avatar">{i%3===0?"م":"ع"}</span>{name===recommended&&<em>مقترح</em>}<h3>{name}</h3><p>{role}</p><strong>{status}</strong><small>المنافسات الحالية <b>{count}</b></small><div className="load"><i style={{width:`${Number(count)*15}%`}}/></div><button disabled={unavailable} onClick={()=>setSelected(name)}>{unavailable?"غير متاح":"إسناد"}</button></article>})}</div></section><div className="stage-actions"><button className="button send-button" onClick={()=>move("procurement","procurement",{assignedTo:selected})}>متابعة مع {selected}</button></div></div>}
 {stage==="procurement"&&<div className="procurement-review-layout"><section className="mechanism-card"><header><div><span className="staff-avatar">م</span><p>الموظف المسند<strong>{booklet.assignedTo||recommended}</strong><small>{booklet.project.contractType} · متاح</small></p></div></header><h2>آليات المحتوى المحلي</h2><p>اختر آلية أو أكثر من توصيات النظام، أو أضف الآلية المناسبة لهذه الكراسة.</p>{localContent.mechanisms.map(rule=>{const checked=selectedMechanismIds.includes(rule.id);return <article className={`mechanism-rule selectable ${checked?"selected":""}`} key={rule.id} onClick={()=>setSelectedMechanismIds(ids=>checked?ids.filter(item=>item!==rule.id):[...ids.filter(item=>!(rule.id==="weight"&&item==="minimum")&&!(rule.id==="minimum"&&item==="weight")),rule.id])}><i>{checked?"✓":""}</i><div><strong>{rule.label}</strong><small>{rule.status==="applies"?"موصى بها":rule.status==="not-applies"?"غير موصى بها":"تحتاج قرارك"} · {rule.reason}</small><em>{rule.reference}</em></div></article>})}<label className="custom-mechanism"><strong>آلية أخرى (اختياري)</strong><input value={customMechanism} onChange={event=>setCustomMechanism(event.target.value)} placeholder="اكتب الآلية المناسبة…" type="text"/></label><div className="mandatory-review-list"><strong>البنود الإلزامية في الكراسة</strong>{booklet.quantities.filter(item=>item.mandatoryStatus==="listed").length?booklet.quantities.filter(item=>item.mandatoryStatus==="listed").map(item=><span key={item.id}>✓ {item.mandatoryCode} — {item.officialName||item.item}</span>):<span>لا توجد بنود مرتبطة بالقائمة.</span>}</div><div className="attachment-note"><strong>الملاحق المطلوبة</strong>{localContent.annexes.map(annex=><span key={annex}>✓ {annex}</span>)}</div></section><aside className="employee-decision"><h2>قرار الموظف</h2><p>{localContent.highValue?"بعد الاعتماد ستنتقل الكراسة لسلسلة الموافقات والهيئة.":"القيمة أقل من 25 مليون ريال؛ بعد الاعتماد ستنتقل مباشرة إلى لوحة المتابعة."}</p><textarea value={comment} onChange={e=>setComment(e.target.value)} placeholder="اكتب ملاحظاتك…"/><button className="button send-button" disabled={!selectedMechanismIds.length&&!customMechanism.trim()} onClick={approveProcurement}>{localContent.highValue?"اعتماد وإرسال لسلسلة الموافقات والهيئة":"اعتماد وإكمال المسار الداخلي"}</button>{!selectedMechanismIds.length&&!customMechanism.trim()?<small>اختر آلية واحدة على الأقل أو أضف آلية مناسبة.</small>:null}<button className="button return-button" disabled={!comment.trim()} onClick={returnForRevision}>إعادة لمدير المشروع</button></aside></div>}
 {stage==="authority"&&<AuthorityView analysisError={analysisError} analysisLoading={analysisLoading} booklet={booklet} onAccept={acceptRate} onApproveStep={approveCurrentStep} onRetry={()=>void generateAnalysis(booklet)}/>}</div>}

export function SimilarBookletAlert({ booklet }: { booklet: SavedBooklet }) {
 const value = Number.isFinite(booklet.total) && booklet.total > 0
  ? booklet.total : readNonnegativeNumber(booklet.project.estimatedBudget);
 return <section className="pmo-duplicate-alert" aria-labelledby="pmo-duplicate-title">
  <h2 id="pmo-duplicate-title"><span aria-hidden="true">⚠</span> فيه كراسة مشابهة</h2>
  <dl>
   <div><dt>اسم المنافسة</dt><dd>{booklet.project.projectName || booklet.id}</dd></div>
   <div><dt>القيمة التقديرية</dt><dd>{value === undefined ? "غير محددة" : `${money.format(value)} ريال`}</dd></div>
  </dl>
 </section>;
}

function DynamicCase({booklet,waiting}:{booklet:SavedBooklet;waiting:string}){const metadata=[booklet.project.department,booklet.project.sector,booklet.id].filter(Boolean).join(" · ");return <section className="stage-case"><header><span className="case-icon"><Image alt="" height={24} src="/assets/figma/case-file.svg" width={24}/></span><div><h1>{booklet.project.projectName||"كراسة جديدة"}</h1><p>{metadata}</p></div><Link className="button button-secondary" href={`/booklets/${booklet.id}/file`}>عرض ملف الكراسة</Link></header><div className="stage-summary"><article><span>نوع العقد</span><strong>{booklet.project.contractType}</strong></article><article><span>التكلفة التقديرية</span><strong>{money.format(booklet.total)} ريال</strong></article><article><span>المسار</span><strong>{booklet.total>=25000000?"عالية القيمة · تمر بالهيئة":"مسار داخلي"}</strong></article><article><span>البنود</span><strong>{booklet.quantities.length}</strong></article></div><footer><i/><strong>{waiting}</strong></footer></section>}
function SmartSummary({booklet}:{booklet:SavedBooklet}){return <aside className="smart-summary-card"><header><span>✦ أعدّه المساعد</span><h2>الملخص الذكي</h2></header><p>{booklet.scope.sections.length} أقسام جاهزة للمراجعة</p><dl><div><dt>الهدف</dt><dd>{booklet.project.needDescription}</dd></div><div><dt>النوع والقيمة</dt><dd>{booklet.project.contractType} · {money.format(booklet.total)} ريال</dd></div><div><dt>المدة والموقع</dt><dd>{booklet.project.duration||"غير محددة"} · {booklet.project.location||"غير محدد"}</dd></div><div><dt>جدول الكميات</dt><dd>{booklet.quantities.length} بندًا</dd></div></dl><h3>الفحص التلقائي</h3><ul><li>✓ الأقسام الأساسية موجودة</li><li>✓ بيانات الكميات محفوظة</li>{booklet.scope.warnings.map(w=><li className="warn" key={w}>! {w}</li>)}</ul></aside>}
function AuthorityView({analysisError,analysisLoading,booklet,onAccept,onApproveStep,onRetry}:{analysisError:string;analysisLoading:boolean;booklet:SavedBooklet;onAccept:()=>void;onApproveStep:()=>void;onRetry:()=>void}){
 const analysis=booklet.workflowAnalysis;
 const priority = {missing: 0, warning: 1, passed: 2};
 const labels = {missing: "عالية • استكمال مطلوب", warning: "متوسطة • مراجعة", passed: "مجتاز"};
 const ordered = analysis?.checks.slice().sort((a,b) => priority[a.status] - priority[b.status]);
 const approvalStep=booklet.approvalStep||0;
 const approvalLabels=["رئيس الإدارة","رئيس القطاع","المدير التنفيذي"];
 const [discussionOpen,setDiscussionOpen]=useState(false);
 const [email,setEmail]=useState("");
 const [emailError,setEmailError]=useState("");
 const [sent,setSent]=useState(false);
 function sendDiscussion(event:React.FormEvent){event.preventDefault();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){setEmailError("أدخل بريدًا إلكترونيًا صحيحًا");return}setEmailError("");setSent(true)}
 return <>
  <section className="workflow-card approval-chain-card"><h2>سلسلة الموافقات</h2><div className="approval-chain">{approvalLabels.map((label,index)=><div className={`approval-step ${approvalStep===index?"current":""}`} key={label}><strong>{label}</strong><small>{approvalStep>index?"اكتملت المراجعة":approvalStep===index?"بانتظار الموافقة":"لم تبدأ"}</small></div>)}<span>←</span><div className={`approval-step ${approvalStep===3?"current":""}`}><strong>هيئة كفاءة الإنفاق</strong><small>{approvalStep===3?"بانتظار قرار الجهة":"بانتظار اكتمال الموافقات"}</small></div></div>{approvalStep<3?<div className="approval-action"><div><span>الإجراء المطلوب الآن</span><strong>اعتماد {approvalLabels[approvalStep]}</strong></div><button className="button approval-next-button" onClick={onApproveStep} type="button"><span>اعتماد وإرسال إلى {approvalStep<2?approvalLabels[approvalStep+1]:"هيئة كفاءة الإنفاق"}</span><b aria-hidden="true">←</b></button></div>:null}</section>
  <div className="authority-layout">
   <section className="workflow-card authority-file">
    <h2>ملف الإرسال للهيئة</h2>
    <p>{analysis?.summary||"يجري تحليل بيانات الكراسة المدخلة…"}</p>
    <ul className="check-list">{ordered?.map((check)=><li className={`analysis-check-${check.status}`} key={check.label}><strong>{labels[check.status]} • {check.label}</strong><span>{check.detail}</span></li>)}</ul>
    {analysis?.recommendations?.length ? <>
      <h3>توصيات المراجعة</h3>
      <ol className="authority-risks">{analysis.recommendations.slice().sort((a,b) => {
        const rank = (text:string) => priority[ordered?.find(c => text.includes(c.label))?.status ?? "passed"];
        return rank(a) - rank(b);
      }).map((item,i) => <li key={i}>{item}</li>)}</ol>
    </> : null}
    <h3>المرفقات المستخرجة من الكراسة</h3>
    <div className="attachment"><strong>ملف الكراسة ({booklet.id}).pdf</strong><span>{booklet.scope.sections.length} أقسام</span></div>
    <div className="attachment"><strong>جدول الكميات.csv</strong><span>{booklet.quantities.length} بند</span></div>
    {analysis?.risks.length?<><h3>نقاط تحتاج انتباهًا</h3><ul className="authority-risks">{analysis.risks.map((risk)=><li key={risk}>{risk}</li>)}</ul></>:null}
   </section>
   <aside className="workflow-card authority-status">
    <h2>حالة الطلب لدى الهيئة</h2>
    <ol><li className="done">استلام بيانات الكراسة</li><li className={analysis?"done":"current"}>{analysis?"تم فحص بيانات الكراسة":"يجري فحص بيانات الكراسة"}</li><li className={approvalStep===3?"current":""}>بانتظار قرار الجهة</li><li>الاعتماد في لوحة المتابعة</li></ol>
    {analysisLoading?<div className="ai-analysis-state"><strong>جارٍ فحص بيانات الكراسة…</strong><span>يتم التحقق من اكتمال البيانات والمرفقات.</span></div>:null}
    {analysisError?<div className="ai-analysis-state error"><strong>{analysisError}</strong><button className="button button-secondary" onClick={onRetry} type="button">إعادة التحليل</button></div>:null}
    {analysis?<><div className="analysis-meta"><span>اكتمال الملف: {analysis.completenessScore}%</span><span>نوع الفحص: {analysis.mode==="ai"?"تحليل آلي":"قواعد تحقق"}</span></div>{analysis.note?<p className="analysis-note">{analysis.note}</p>:null}</>:null}
    <button className="button send-button" disabled={!analysis||analysisLoading||approvalStep<3} onClick={onAccept} type="button">اعتماد قرار الجهة ونقل الكراسة للمتابعة</button>
    <button className="button discussion-button" disabled={!analysis||analysisLoading} onClick={()=>{setDiscussionOpen(true);setSent(false)}} type="button">مناقشة مع الجهة</button>
   </aside>
  </div>
  {discussionOpen?<div className="discussion-modal-backdrop" onMouseDown={()=>setDiscussionOpen(false)}><section aria-labelledby="discussion-title" aria-modal="true" className="discussion-modal" onMouseDown={event=>event.stopPropagation()} role="dialog"><button aria-label="إغلاق" className="modal-close" onClick={()=>setDiscussionOpen(false)} type="button">×</button><h2 id="discussion-title">مناقشة مع الجهة</h2>{sent?<div className="discussion-success"><strong>تم تسجيل طلب المناقشة</strong><p>سيتم التواصل عبر {email}.</p><button className="button send-button" onClick={()=>setDiscussionOpen(false)} type="button">حسنًا</button></div>:<form onSubmit={sendDiscussion}><p>أدخل بريدك الإلكتروني لتسجيل طلب مناقشة ملاحظات الكراسة مع الجهة.</p><label htmlFor="discussion-email">البريد الإلكتروني</label><input autoFocus id="discussion-email" onChange={event=>setEmail(event.target.value)} placeholder="name@example.com" type="email" value={email}/>{emailError?<small>{emailError}</small>:null}<button className="button discussion-button" type="submit">إرسال</button></form>}</section></div>:null}
 </>;
}
