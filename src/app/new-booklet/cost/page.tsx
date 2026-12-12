import { AppShell } from "@/components/layout/app-shell";
import { EstimatedCost } from "@/features/new-booklet/estimated-cost";

export default function CostPage() {
  return (
    <AppShell activeNavigation="new" crumb="وَسَاق / كراسة جديدة / التكلفة التقديرية" title="كراسة جديدة">
      <EstimatedCost />
    </AppShell>
  );
}
