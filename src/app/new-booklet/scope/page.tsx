import { AppShell } from "@/components/layout/app-shell";
import { ScopeDraft } from "@/features/new-booklet/scope-draft";

export default function ScopePage() {
  return (
    <AppShell activeNavigation="new" crumb="وَسَاق / كراسة جديدة / نطاق العمل" title="نطاق العمل">
      <ScopeDraft />
    </AppShell>
  );
}
