"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { AssistantAnswer, emptyProjectDraft, isImportedBooklet, loadAssistantAnswers, loadProjectDraft, ProjectDraft, saveAssistantAnswers } from "./booklet-draft";
import { WizardStepper } from "./wizard-stepper";
import { MandatoryItemPicker } from "./mandatory-item-picker";
import { loadSelectedProjectItems } from "./selected-project-items";

type Question = { id: string; text: string; replies?: string[]; field: string };
type ValidationFeedback = { input: string; message: string; canSkip: boolean };

const vagueAnswers = ["اي حاجة", "أي حاجة", "اي حاجه", "أي حاجه", "اي كلام", "أي كلام", "مش مهم", "براحتك", "كيفك", "بردو", "بيبي"];
const unknownAnswers = /^(مش عارف|معرفش|ما اعرف|ما أعرف|لا اعرف|لا أعرف|غير معروف|مش محدد|غير محدد)$/;
const numberPattern = /[0-9٠-٩]/;

function validateAnswer(question: Question, value: string): Omit<ValidationFeedback, "input"> | null {
  const normalized = value.trim().replace(/\s+/g, " ");
  if (unknownAnswers.test(normalized)) {
    return { canSkip: true, message: "لا مشكلة. يمكنك تخطي هذا السؤال مؤقتًا، أو كتابة تقدير مبدئي إذا كان متاحًا." };
  }
  if (normalized.length < 2 || vagueAnswers.includes(normalized)) {
    return { canSkip: false, message: `الإجابة غير واضحة بالنسبة إلى «${question.field}». ${question.text}` };
  }
  if (["quantities", "capacity"].includes(question.id) && !numberPattern.test(normalized)) {
    return { canSkip: true, message: "أحتاج رقمًا أو كمية تقريبية حتى أستطيع استخدامها. مثال: 500 مقعد، أو 4 شاشات. وإذا لم تعرف الآن يمكنك التخطي مؤقتًا." };
  }
  if (question.id === "duration" && !numberPattern.test(normalized) && !/شهر|أشهر|سنة|سنوات|أسبوع|أسابيع/.test(normalized)) {
    return { canSkip: true, message: "اكتب مدة قابلة للقياس، مثل: 3 أشهر أو سنة، أو اختر «غير محدد»." };
  }
  return null;
}

function buildQuestions(project: ProjectDraft): Question[] {
  const description = project.needDescription;
  const isService = project.contractType === "خدمات";
  const questions: Question[] = [];
  if (!description.trim()) questions.push({ id: "need", field: "الاحتياج", text: isService ? "ما الخدمة التي تحتاجها الجهة؟ اشرح الاحتياج والنتيجة المطلوبة." : "ما الذي تريد الجهة توريده؟ اشرح الاحتياج بكلامك، حتى لو بصورة مختصرة." });
  questions.push({ id: "items", field: "الأصناف والكميات", text: description ? `فهمت أن الاحتياج هو: «${description}». ${isService ? "ما الخدمات والمخرجات المطلوب تنفيذها؟" : "وش البنود اللي تحتاجها؟"}` : isService ? "ما الخدمات والمخرجات المطلوبة؟" : "وش البنود اللي تحتاجها؟" });
  questions.push({ id: "specs", field: "المواصفات", text: isService ? "ما معايير الأداء والجودة المطلوبة للخدمة؟" : "ما أهم المواصفات الفنية أو معايير الأداء المطلوبة لكل صنف؟" });
  if (!project.location.trim()) questions.push({ id: "location", field: "موقع التنفيذ", text: "أين سيتم التوريد أو التنفيذ؟ وهل يوجد أكثر من موقع؟" });
  if (!project.duration.trim()) questions.push({ id: "duration", field: "مدة التنفيذ", text: "ما مدة التوريد والتنفيذ المتوقعة؟", replies: ["شهر", "3 أشهر", "6 أشهر", "غير محدد"] });
  if(isService){questions.push({id:"service-level",field:"مستوى الخدمة",text:"ما مستوى الخدمة المطلوب، وساعات التغطية، وأزمنة الاستجابة والمعالجة؟"});questions.push({id:"workforce",field:"العمالة",text:"ما عدد العمالة المطلوبة ومؤهلاتها ومواقع عملها ونظام الورديات؟"})}
  else questions.push({ id: "services", field: "الخدمات المصاحبة", text: "هل يشمل التوريد النقل أو التركيب أو التشغيل أو تدريب المستخدمين؟", replies: ["توريد فقط", "توريد وتركيب", "توريد وتركيب وتدريب", "غير محدد"] });
  questions.push({ id: "warranty", field: "الضمان والدعم", text: "ما مدة الضمان المطلوبة؟ وهل تحتاجون صيانة أو دعمًا فنيًا؟", replies: ["سنة", "سنتان", "3 سنوات", "غير محدد"] });
  if (/حاسب|خادم|خوادم|شبكة|كامير|تقني|شاش/.test(description)) questions.push({ id: "technical", field: "التكامل التقني", text: "هل توجد أنظمة أو شبكة حالية يجب أن تتكامل معها الأجهزة الجديدة؟" });
  if (/قاعة|تدريب/.test(description)) questions.push({ id: "capacity", field: "الطاقة الاستيعابية", text: "ما عدد المستفيدين أو الطاقة الاستيعابية المطلوب تجهيزها؟" });
  questions.push({ id: "attachments", field: "المراجع", text: "هل توجد مواصفات أو عروض أسعار أو كراسة سابقة يمكن الاعتماد عليها؟", replies: ["نعم", "لا", "سأضيفها لاحقًا"] });
  return questions;
}

export function AssistantQuestions() {
  const [project, setProject] = useState<ProjectDraft>(emptyProjectDraft);
  const [loaded, setLoaded] = useState(false);
  const [imported, setImported] = useState(false);
  const [answers, setAnswers] = useState<AssistantAnswer[]>([]);
  const [draft, setDraft] = useState("");
  const [feedback, setFeedback] = useState<ValidationFeedback | null>(null);

  useEffect(() => {
    const loadedProject = loadProjectDraft();
    setProject(loadedProject);
    setImported(isImportedBooklet());
    const saved = loadAssistantAnswers();
    const legacyFlow = saved.some((answer) => answer.question === "الأصناف" || answer.question === "الكميات");
    if (legacyFlow && !loadSelectedProjectItems().length) {
      saveAssistantAnswers([]);
      setAnswers([]);
    } else {
      const validFields = new Set(buildQuestions(loadedProject).map((question) => question.field));
      const sanitized = saved.filter((answer) => answer && typeof answer.question === "string" && typeof answer.value === "string" && validFields.has(answer.question));
      const unique = sanitized.filter((answer, index) => sanitized.findIndex((item) => item.question === answer.question) === index);
      if (unique.length !== saved.length) saveAssistantAnswers(unique);
      setAnswers(unique);
    }
    setLoaded(true);
  }, []);
  const questions = useMemo(() => buildQuestions(project), [project]);
  const answeredFields = useMemo(() => new Set(answers.map((answer) => answer.question)), [answers]);
  const currentQuestion = questions.find((question) => !answeredFields.has(question.field));
  const completed = !currentQuestion;

  function answer(value: string) {
    const text = value.trim();
    if (!text || !currentQuestion) return;
    const validation = validateAnswer(currentQuestion, text);
    if (validation) {
      setFeedback({ input: text, ...validation });
      setDraft("");
      return;
    }
    setAnswers((current) => {
      const next = [...current, { question: currentQuestion.field, value: text }];
      saveAssistantAnswers(next);
      return next;
    });
    setFeedback(null);
    setDraft("");
  }
  function skipQuestion() {
    if (!currentQuestion) return;
    setAnswers((current) => {
      const next = [...current, { question: currentQuestion.field, value: "غير محدد — يحتاج مراجعة" }];
      saveAssistantAnswers(next);
      return next;
    });
    setFeedback(null);
  }
  function sendMessage(event: FormEvent) { event.preventDefault(); answer(draft); }

  const summary: string[][] = [
    ["اسم المشروع", project.projectName || "لم يُحدد"], ["نوع العقد", project.contractType],
    ["وصف الاحتياج", project.needDescription || "سيحدده المساعد"], ["الموقع", project.location || "لم يُحدد"],
    ["مدة التنفيذ", project.duration || "لم تُحدد"], ["الميزانية", project.estimatedBudget ? `${project.estimatedBudget} ريال` : "لم تُحدد"],
    ...answers.map((item) => [item.question, item.value]),
  ];

  if (!loaded) return <div className="new-booklet-page" />;

  return (
    <div className="new-booklet-page questions-page">
      <WizardStepper currentStep={2} />
      <div className="questions-layout">
        <section className="chat-card" aria-labelledby="assistant-chat-title">
          <header className="chat-heading"><h1 id="assistant-chat-title">مساعد الكراسة</h1><span>{Math.min(answeredFields.size, questions.length)} من {questions.length}</span></header>
          <div className="messages" aria-live="polite">
            <AssistantMessage text={`أهلًا منيرة. قرأت بيانات المشروع وسأسألك فقط عن المعلومات اللازمة لإعداد كراسة ${project.contractType}.`} />
            {answers.map((item, index) => {const answeredQuestion=questions.find((question)=>question.field===item.question);return <div className="conversation-pair" key={`${item.question}-${index}`}><AssistantMessage text={answeredQuestion?.text||item.question||"إجابة محفوظة"} /><article className="message user"><div className="message-content"><p>{item.value||"غير محدد"}</p></div></article></div>})}
            {currentQuestion && <article className="message assistant"><span className="assistant-avatar"><Image alt="" height={18} src="/assets/figma/ai-spark.svg" width={18} /></span><div className={`message-content ${currentQuestion.id === "items" ? "items-message-content" : ""}`}><p>{currentQuestion.text}</p>{currentQuestion.id === "items" ? <MandatoryItemPicker onComplete={answer} /> : currentQuestion.replies && <div className="quick-replies">{currentQuestion.replies.map((reply) => <button key={reply} onClick={() => answer(reply)} type="button">{reply}</button>)}</div>}</div></article>}
            {feedback && <div className="validation-conversation"><article className="message user"><div className="message-content"><p>{feedback.input}</p></div></article><article className="message assistant validation-message"><span className="assistant-avatar"><Image alt="" height={18} src="/assets/figma/ai-spark.svg" width={18} /></span><div className="message-content"><p>{feedback.message}</p><div className="quick-replies">{feedback.canSkip && <button onClick={skipQuestion} type="button">تخطي مؤقتًا</button>}<button onClick={() => setFeedback(null)} type="button">سأوضح الإجابة</button></div></div></article></div>}
            {completed && <AssistantMessage text="اكتملت المعلومات المبدئية. يمكنك الآن الانتقال إلى جدول الكميات المقترح." />}
          </div>
          {!completed && currentQuestion.id !== "items" && <form className="message-composer" onSubmit={sendMessage}><input aria-label="إجابتك" onChange={(event) => { setDraft(event.target.value); if (feedback) setFeedback(null); }} placeholder="اكتب إجابتك أو اختر إجابة سريعة…" value={draft} /><button className="button button-primary" type="submit">إرسال</button></form>}
        </section>
        <aside className="understanding-card"><h2>ما فهمه المساعد</h2><span className="extracted-pill">يتحدث مع كل إجابة</span><dl>{summary.map(([label, value], index) => <div key={`${label}-${index}`}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><p className="tech-note">هذه مرحلة جمع معلومات منظمة. ربط النموذج اللغوي ومحرك القواعد سيتم في مرحلة التكامل.</p></aside>
      </div>
      <div className="form-actions"><Link className={`button ${completed || imported ? "button-primary" : "button-disabled"}`} aria-disabled={!completed && !imported} href={completed || imported ? "/new-booklet/quantities" : "#"}>{imported ? "مراجعة جدول الكميات" : "عرض جدول الكميات المقترح"}</Link><Link className="button button-secondary" href="/new-booklet/details">رجوع وتعديل البيانات</Link></div>
    </div>
  );
}

function AssistantMessage({ text }: { text: string }) {
  return <article className="message assistant"><span className="assistant-avatar"><Image alt="" height={18} src="/assets/figma/ai-spark.svg" width={18} /></span><div className="message-content"><p>{text}</p></div></article>;
}
