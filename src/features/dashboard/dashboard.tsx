import Image from "next/image";
import { booklets, dashboardStats, statusLabels } from "@/data/dashboard";

const number = new Intl.NumberFormat("en-US");

export function Dashboard() {
  return (
    <div className="dashboard">
      <section className="welcome-row">
        <div><h1>مساء الخير، منيرة</h1><p>عندك كراستان تحتاجان إجراءك اليوم</p></div>
        <a className="button button-primary" href="/new-booklet">كراسة جديدة مع المساعد</a>
      </section>

      <section className="stats-grid" aria-label="ملخص الكراسات">
        {dashboardStats.map((stat) => <article className="stat-card" key={stat.label}><span>{stat.label}</span><strong className={`tone-${stat.tone}`}>{stat.value}</strong></article>)}
      </section>

      <section className="ai-banner">
        <Image alt="" className="brand-orb" height={398} src="/assets/figma/brand-orb.svg" width={450} />
        <div className="banner-content"><span className="banner-label">مساعد الكراسة الذكي</span><h2>ابدأ كراستك بالإجابة عن أسئلة قصيرة</h2><p>يبني المساعد جدول الكميات برموز اعتماد، ويكتب نطاق العمل، ويقدّر التكلفة، ويحدد متطلبات المحتوى المحلي. وأنت تراجع وتعتمد.</p><a className="button button-accent" href="/new-booklet">ابدأ الآن</a></div>
      </section>

      <section className="table-card">
        <h2>كراساتي</h2>
        <div className="table-wrap"><table><thead><tr><th>رقم الكراسة</th><th>اسم المنافسة</th><th>القيمة التقديرية</th><th>المرحلة</th><th>آخر تحديث</th></tr></thead><tbody>
          {booklets.map((booklet) => <tr key={booklet.id}><td className="ltr-code"><a href={booklet.id === "SIM-2027-031" ? "/booklets/SIM-2027-031" : "#"}>{booklet.id}</a></td><td className="booklet-name">{booklet.name}</td><td>{number.format(booklet.estimatedValue)} ريال</td><td><span className={`status status-${booklet.status}`}>{statusLabels[booklet.status]}</span></td><td>{booklet.updatedAt}</td></tr>)}
        </tbody></table></div>
      </section>
    </div>
  );
}
