"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export type BookletWorkflowStatus =
  | "draft"
  | "pmo_review"
  | "returned_by_pmo"
  | "procurement_review"
  | "authority_review"
  | "approved";

const summary = [
  ["نوع العقد", "توريد"],
  ["التكلفة التقديرية", "26,102,000 ريال"],
  ["المسار", "عالية القيمة · تمر بالهيئة"],
  ["البنود", "14 (6 إلزامية)"],
];

export function ReturnedByPmo() {
  const [comment, setComment] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <div className="workflow-page returned-workflow">
      <section className="return-alert">
        <span className="return-alert-icon" aria-hidden="true">↩</span>
        <div>
          <h1>أُعيدت الكراسة من فريق PMO</h1>
          <p>نحتاج إثبات تواصل مع الموردين الوطنيين قبل قبول مبرر تخفيض النسبة.</p>
          <small>عدّلي المطلوب، واكتبي ردك في الملاحظات، ثم أعيدي الإرسال.</small>
        </div>
      </section>

      <section className="workflow-card comments-card">
        <h2>الملاحظات والمبررات</h2>
        <Comment author="مدير المشروع" badge="مبرر تخفيض النسبة" time="11 ديسمبر · 10:42" tone="warning" avatar="ا">
          لا يوجد مصنع وطني ينتج اللوحات التفاعلية متعددة اللمس بالمواصفة المطلوبة خلال مدة التوريد.
        </Comment>
        <Comment author="فريق PMO" badge="إعادة" time="11 ديسمبر · 13:05" tone="danger" avatar="P">
          نحتاج إثبات تواصل مع الموردين الوطنيين قبل قبول مبرر تخفيض النسبة.
        </Comment>
        <Comment author="مدير المشروع" badge="رد" time="11 ديسمبر · 14:20" tone="success" avatar="ا">
          تواصلنا مع 3 موردين وطنيين، وأرفقنا ردودهم في ملف الكراسة.
        </Comment>
        <div className="comment-composer">
          <input aria-label="إضافة تعليق" onChange={(event) => setComment(event.target.value)} placeholder="اكتبي تعليقًا بصفتك: مدير المشروع" value={comment} />
          <button className="button button-secondary" disabled={!comment.trim()} type="button">إضافة تعليق</button>
        </div>
      </section>

      <section className="workflow-card resend-card">
        <div><h2>الإرسال إلى PMO</h2><p>قرارات البنود السابقة محفوظة، وما تحتاجين تعديله المطابقة.</p></div>
        <div className="workflow-actions">
          <Link className="button button-secondary" href="/new-booklet/quantities">فتح جدول الكميات</Link>
          <button className="button send-button" onClick={() => setSent(true)} type="button">إعادة الإرسال إلى PMO</button>
        </div>
      </section>
      {sent && <p className="workflow-feedback">تمت إعادة إرسال الكراسة إلى فريق PMO بنجاح.</p>}
    </div>
  );
}

function Comment({ author, avatar, badge, children, time, tone }: { author: string; avatar: string; badge: string; children: React.ReactNode; time: string; tone: "warning" | "danger" | "success" }) {
  return (
    <article className="workflow-comment">
      <span className={`comment-avatar ${tone}`}>{avatar}</span>
      <div className="comment-bubble">
        <header><strong>{author}</strong><span className={`comment-tag ${tone}`}>{badge}</span><time>{time}</time></header>
        <p>{children}</p>
      </div>
    </article>
  );
}

export function AuthorityApprovals() {
  const [decision, setDecision] = useState<"idle" | "accepted" | "revision">("idle");

  return (
    <div className="workflow-page approvals-workflow">
      <div className="workflow-role"><i/><strong>دورك:</strong><span>تابع الموافقات، ووافق أو أعد الكراسة مع تعليق.</span></div>
      <section className="approval-case-card">
        <header>
          <span className="case-icon"><Image alt="" height={24} src="/assets/figma/case-file.svg" width={24} /></span>
          <div><h1>توريد تجهيزات قاعة التدريب ومركز العمليات</h1><p>SIM-2027-031 · إدارة التدريب والتطوير · منيرة الشهراني</p></div>
          <Link className="button button-secondary" href="/booklets/SIM-2027-031/file">عرض ملف الكراسة</Link>
        </header>
        <div className="pmo-case-summary">{summary.map(([label, value]) => <article key={label}><span>{label}</span><strong>{value}</strong></article>)}</div>
        <footer><span className="authority-dot" /><strong>بانتظار: هيئة كفاءة الإنفاق والمشروعات الحكومية</strong><span>تحلل النسبة المستهدفة للمحتوى المحلي (محاكاة)</span></footer>
      </section>

      <section className="workflow-card approval-chain-card">
        <h2>سلسلة الموافقات</h2>
        <div className="approval-chain">
          <ApprovalStep title="رئيس الإدارة" detail="وافق · 10 ديسمبر" />
          <span>←</span><ApprovalStep title="رئيس القطاع" detail="وافق · 11 ديسمبر" />
          <span>←</span><ApprovalStep title="المدير التنفيذي" detail="وافق · 12 ديسمبر" />
          <span>←</span><ApprovalStep current title="هيئة كفاءة الإنفاق" detail="لدى الهيئة" />
        </div>
      </section>

      <div className="authority-layout">
        <section className="workflow-card authority-file">
          <h2>ملف الإرسال للهيئة</h2>
          <p>قائمة التحقق قبل الإرسال (تُعبّأ آليًا من فحص المنصة)</p>
          <ul className="check-list"><li>جدول الكميات برموز اعتماد صحيحة</li><li>آلية المحتوى المحلي معتمدة من الموظف</li><li>الملاحق 7 و8 مرفقة</li><li>موافقات السلسلة مكتملة</li></ul>
          <h3>المرفقات</h3>
          <Attachment name="ملف الكراسة (RFX).pdf" size="2.4 MB" />
          <Attachment name="ملف الكراسة المنظم (مولّد من المنصة).pdf" size="380 KB" />
          <Attachment name="جدول الكميات.csv" size="12 KB" />
        </section>

        <aside className="workflow-card authority-status">
          <h2>حالة الطلب لدى الهيئة</h2>
          <ol><li className="done">لدى الهيئة</li><li className="done">يتم تحليل النسبة المستهدفة</li><li className="current">بانتظار قبول الجهة</li><li>تم الاتفاق</li></ol>
          <div className="target-rate"><span>النسبة المستهدفة المقترحة من الهيئة</span><strong>40%</strong><small>رقم اصطناعي للمحاكاة</small></div>
          <label>مبررات طلب مراجعة النسبة (مطلوبة عند طلب المراجعة)<textarea placeholder="مثال: محدودية الموردين الوطنيين لبعض البنود" /></label>
          <button className="button send-button" onClick={() => setDecision("accepted")} type="button">قبول النسبة</button>
          <button className="button return-button" onClick={() => setDecision("revision")} type="button">طلب مراجعة النسبة</button>
        </aside>
      </div>
      {decision !== "idle" && <p className="workflow-feedback">{decision === "accepted" ? "تم قبول النسبة وإرسال القرار." : "تم تسجيل طلب مراجعة النسبة."}</p>}
    </div>
  );
}

function ApprovalStep({ current = false, detail, title }: { current?: boolean; detail: string; title: string }) {
  return <div className={`approval-step${current ? " current" : ""}`}><strong>{title}</strong><small>{detail}</small></div>;
}

function Attachment({ name, size }: { name: string; size: string }) {
  return <div className="attachment"><strong>{name}</strong><span>{size}</span></div>;
}
