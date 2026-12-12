"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { WizardStepper } from "./wizard-stepper";

type Message = { id: number; role: "assistant" | "user"; text: string; replies?: string[] };

const initialMessages: Message[] = [
  { id: 1, role: "assistant", text: "أهلًا منيرة. خلّنا نجهز الكراسة مع بعض. وش تبين تشترين أو تنفّذين؟ اكتبي بكلامك." },
  { id: 2, role: "user", text: "نجهز قاعة تدريب لـ 40 متدرب فيها شاشات تفاعلية وأجهزة حاسب، ومركز عمليات صغير فيه خوادم وشبكة وكاميرات مراقبة." },
  { id: 3, role: "assistant", text: "واضح. كم مدة التنفيذ المتوقعة؟", replies: ["3 أشهر", "6 أشهر", "سنة"] },
  { id: 4, role: "assistant", text: "هل تحتاجين تركيب وتشغيل وتدريب للمستخدمين؟", replies: ["نعم", "لا"] },
  { id: 5, role: "user", text: "نعم، مع ضمان سنتين ودعم فني." },
  { id: 6, role: "assistant", text: "أجهّز لك جدول الكميات المقترح وأطابقه مع القائمة الإلزامية…" },
];

const summary = [
  ["نوع الاحتياج", "توريد وتركيب"],
  ["الموقع", "قاعة تدريب + مركز عمليات"],
  ["عدد المتدربين", "40"],
  ["مدة التنفيذ", "6 أشهر"],
  ["التركيب والتدريب", "مطلوب"],
  ["الضمان", "سنتان"],
  ["البنود المتوقعة", "14 بندًا"],
];

export function AssistantQuestions() {
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState("");
  const [selectedReplies, setSelectedReplies] = useState<Record<number, string>>({ 3: "6 أشهر" });

  function sendMessage(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setMessages((current) => [...current, { id: Date.now(), role: "user", text }]);
    setDraft("");
  }

  return (
    <div className="new-booklet-page questions-page">
      <WizardStepper currentStep={2} />

      <div className="questions-layout">
        <section className="chat-card" aria-labelledby="assistant-chat-title">
          <header className="chat-heading">
            <h1 id="assistant-chat-title">مساعد الكراسة</h1>
            <span>٤ أسئلة من ٥</span>
          </header>

          <div className="messages" aria-live="polite">
            {messages.map((message) => (
              <article className={`message ${message.role}`} key={message.id}>
                {message.role === "assistant" && (
                  <span className="assistant-avatar"><Image alt="" height={18} src="/assets/figma/ai-spark.svg" width={18} /></span>
                )}
                <div className="message-content">
                  <p>{message.text}</p>
                  {message.replies && (
                    <div className="quick-replies">
                      {message.replies.map((reply) => (
                        <button
                          className={selectedReplies[message.id] === reply ? "selected" : ""}
                          key={reply}
                          onClick={() => setSelectedReplies((current) => ({ ...current, [message.id]: reply }))}
                          type="button"
                        >
                          {reply}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>

          <form className="message-composer" onSubmit={sendMessage}>
            <input aria-label="إجابتك" onChange={(event) => setDraft(event.target.value)} placeholder="اكتبي إجابتك…" value={draft} />
            <button className="button button-primary" type="submit">إرسال</button>
          </form>
        </section>

        <aside className="understanding-card">
          <h2>ما فهمه المساعد</h2>
          <span className="extracted-pill">يُستخرج آليًا من إجاباتك</span>
          <dl>
            {summary.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
          <p className="tech-note">نموذج لغوي يحوّل كلامك إلى حقول منظمة، والقواعد تتحقق منها.</p>
        </aside>
      </div>

      <div className="form-actions">
        <Link className="button button-primary" href="/new-booklet/quantities">عرض جدول الكميات المقترح</Link>
        <Link className="button button-secondary" href="/new-booklet">رجوع</Link>
      </div>
    </div>
  );
}
