import { AppShell } from "@/components/layout/app-shell";
import { ReviewSubmit } from "@/features/new-booklet/review-submit";

export default function ReviewPage() {
  return (
    <AppShell activeNavigation="new" crumb="وَسَاق / كراسة جديدة / المراجعة والإرسال" title="كراسة جديدة">
      <ReviewSubmit />
    </AppShell>
  );
}
