import { AppShell } from "@/components/layout/app-shell";
import { ScopeOfWork } from "@/features/new-booklet/scope-of-work";

export default function ScopePage() {
  return (
    <AppShell activeNavigation="new" crumb="وَسَاق / كراسة جديدة / نطاق العمل" title="كراسة جديدة">
      <ScopeOfWork />
    </AppShell>
  );
}
