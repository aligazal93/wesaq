import { AppShell } from "@/components/layout/app-shell";
import { QuantityTable } from "@/features/new-booklet/quantity-table";

export default function QuantitiesPage() {
  return (
    <AppShell activeNavigation="new" crumb="وَسَاق / كراسة جديدة / جدول الكميات" title="كراسة جديدة">
      <QuantityTable />
    </AppShell>
  );
}
