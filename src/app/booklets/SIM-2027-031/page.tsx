import { AppShell } from "@/components/layout/app-shell";
import { booklets } from "@/data/dashboard";
import { AuthorityApprovals, ReturnedByPmo } from "@/features/booklets/booklet-workflow";
import { BookletFile } from "@/features/booklets/booklet-file";
import { PmoReview } from "@/features/booklets/pmo-review";

export default function BookletFilePage() {
  const booklet = booklets.find((item) => item.id === "SIM-2027-031");
  const status = booklet?.status ?? "returned";
  const view = status === "returned" ? <ReturnedByPmo /> : status === "authority" ? <AuthorityApprovals /> : status === "pmo" ? <PmoReview /> : <BookletFile />;
  const meta = status === "returned"
    ? { title: "كراسة معادة", user: { name: "منيرة الشهراني", role: "مدير مشروع" } }
    : status === "authority"
      ? { title: "الموافقات والإرسال", user: { name: "ريم الدوسري", role: "موظف المشتريات" } }
      : status === "pmo"
        ? { title: "مراجعة الكراسة", user: { name: "سعد العتيبي", role: "مكتب إدارة المشاريع" } }
        : { title: "ملف الكراسة", user: { name: "ريم الدوسري", role: "موظف المشتريات" } };

  return (
    <AppShell
      activeNavigation="booklets"
      crumb="وَسَاق / كراساتي / SIM-2027-031"
      title={meta.title}
      user={meta.user}
    >
      {view}
    </AppShell>
  );
}
