import { AppShell } from "@/components/layout/app-shell";
import { NewBookletStart } from "@/features/new-booklet/new-booklet-start";

export default function NewBookletPage() {
  return (
    <AppShell activeNavigation="new" crumb="وَسَاق / كراسة جديدة" title="كراسة جديدة">
      <NewBookletStart />
    </AppShell>
  );
}
