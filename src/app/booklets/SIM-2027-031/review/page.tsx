import { AppShell } from "@/components/layout/app-shell";
import { PmoReview } from "@/features/booklets/pmo-review";

export default function PmoReviewPage() {
  return (
    <AppShell
      activeNavigation="booklets"
      crumb="وَسَاق / كراساتي / SIM-2027-031"
      title="مراجعة الكراسة"
      user={{ name: "سعد العتيبي", role: "مكتب إدارة المشاريع" }}
    >
      <PmoReview />
    </AppShell>
  );
}
