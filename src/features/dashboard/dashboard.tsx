"use client";

import { Impact } from "./impact";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { loadSavedBooklets, SavedBooklet, SavedBookletStage } from "@/features/booklets/saved-booklets";
import { emptyProjectDraft, loadProjectDraft, ProjectDraft } from "@/features/new-booklet/booklet-draft";

const money = new Intl.NumberFormat("ar-SA", { maximumFractionDigits: 0 });
const stageLabels: Record<SavedBookletStage, string> = {
  project: "لدى مدير المشروع",
  pmo: "لدى مكتب المشاريع",
  assignment: "بانتظار الإسناد",
  procurement: "مراجعة المشتريات",
  authority: "لدى هيئة كفاءة الإنفاق",
  returned: "معادة للتعديل",
  approved: "معتمدة",
};
const stagePaths: Record<SavedBookletStage, string> = {
  project: "file", pmo: "review", assignment: "assignment", procurement: "procurement",
  authority: "approvals", returned: "file", approved: "tracking",
};

function hasDraftData(draft: ProjectDraft) {
  return Object.entries(draft).some(([key, value]) => key !== "contractType" && value.trim());
}

function bookletHref(booklet: SavedBooklet) {
  return booklet.stage === "approved"
    ? `/tracking?booklet=${encodeURIComponent(booklet.id)}`
    : `/booklets/${encodeURIComponent(booklet.id)}/${stagePaths[booklet.stage]}`;
}

export function Dashboard() {
  const [booklets, setBooklets] = useState<SavedBooklet[]>([]);
  const [draft, setDraft] = useState<ProjectDraft>(emptyProjectDraft);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const refresh = () => {
      setBooklets(loadSavedBooklets().sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()));
      setDraft(loadProjectDraft());
      setLoaded(true);
    };
    refresh();
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  const hasDraft = loaded && hasDraftData(draft);
  const stats = useMemo(() => {
    const inProgress = booklets.filter((item) => ["pmo", "assignment", "procurement", "authority"].includes(item.stage)).length;
    const returned = booklets.filter((item) => item.stage === "returned" || item.stage === "project").length;
    const approved = booklets.filter((item) => item.stage === "approved").length;
    return [
      { label: "إجمالي الكراسات", value: booklets.length + (hasDraft ? 1 : 0), tone: "primary" },
      { label: "تحتاج إجراءك", value: returned + (hasDraft ? 1 : 0), tone: returned || hasDraft ? "danger" : "success" },
      { label: "قيد المعالجة", value: inProgress, tone: inProgress ? "warning" : "primary" },
      { label: "معتمدة", value: approved, tone: "success" },
    ];
  }, [booklets, hasDraft]);
  const actionCount = stats[1].value;

  return <div className="dashboard">
    <section className="welcome-row">
      <div><h1>مساء الخير، منيرة</h1><p>{loaded ? actionCount ? `لديك ${money.format(actionCount)} ${actionCount === 1 ? "كراسة تحتاج" : "كراسات تحتاج"} إجراءك.` : "لا توجد كراسات تحتاج إجراءك حاليًا." : "جارٍ تحميل بيانات الكراسات…"}</p></div>
      <div className="dashboard-primary-actions"><Link className="button button-secondary" href="/upload-booklet">رفع كراسة جاهزة</Link><Link className="button button-primary" href="/new-booklet">كراسة جديدة مع المساعد</Link></div>
    </section>

    <section className="stats-grid" aria-label="ملخص الكراسات">
      {stats.map((stat) => <article className="stat-card" key={stat.label}><span>{stat.label}</span><strong className={`tone-${stat.tone}`}>{loaded ? money.format(stat.value) : "—"}</strong></article>)}
    </section>

    {loaded && <Impact count={booklets.length} />}

    <section className="ai-banner">
      <Image alt="" className="brand-orb" height={398} src="/assets/figma/brand-orb.svg" width={450}/>
      <div className="banner-content"><span className="banner-label">مساعد الكراسة الذكي</span><h2>{hasDraft ? `أكمل مسودة «${draft.projectName || "الكراسة الحالية"}»` : "ابدأ كراستك بالإجابة عن أسئلة قصيرة"}</h2><p>{hasDraft ? "بيانات المسودة محفوظة على هذا الجهاز ويمكنك استكمال البنود والكميات من آخر نقطة." : "اربط البنود بالقائمة الإلزامية، ثم أنشئ جدول الكميات ونطاق العمل والتكلفة من بيانات المشروع."}</p><Link className="button button-accent" href={hasDraft ? "/new-booklet/details" : "/new-booklet"}>{hasDraft ? "استكمال المسودة" : "ابدأ الآن"}</Link></div>
    </section>

    <section className="table-card">
      <div className="dashboard-table-heading"><h2>أحدث الكراسات</h2><Link href="/booklets">عرض الكل</Link></div>
      <div className="table-wrap"><table><thead><tr><th>رقم الكراسة</th><th>اسم المنافسة</th><th>القيمة التقديرية</th><th>المرحلة</th><th>آخر تحديث</th></tr></thead><tbody>
        {hasDraft && <tr><td className="ltr-code"><Link href="/new-booklet/details">مسودة حالية</Link></td><td className="booklet-name">{draft.projectName || "كراسة بدون اسم"}</td><td>{draft.estimatedBudget ? `${money.format(Number(draft.estimatedBudget.replace(/,/g, "")) || 0)} ريال` : "غير محددة"}</td><td><span className="status status-draft">مسودة</span></td><td>محفوظة محليًا</td></tr>}
        {booklets.slice(0, hasDraft ? 4 : 5).map((booklet) => <tr key={booklet.id}><td className="ltr-code"><Link href={bookletHref(booklet)}>{booklet.id}</Link></td><td className="booklet-name">{booklet.project.projectName || "كراسة بدون اسم"}</td><td>{money.format(booklet.total)} ريال</td><td><span className={`status status-${booklet.stage}`}>{stageLabels[booklet.stage]}</span></td><td>{new Date(booklet.updatedAt).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" })}</td></tr>)}
        {loaded && !hasDraft && !booklets.length && <tr><td className="dashboard-empty" colSpan={5}><strong>لا توجد كراسات حتى الآن</strong><span>ابدأ كراسة جديدة، وستظهر هنا تلقائيًا بعد حفظها أو إرسالها.</span><Link className="button button-primary" href="/new-booklet">إنشاء كراسة جديدة</Link></td></tr>}
      </tbody></table></div>
    </section>
  </div>;
}
