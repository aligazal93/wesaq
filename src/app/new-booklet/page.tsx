import { AppShell } from "@/components/layout/app-shell";
import { ProjectDetailsForm } from "@/features/new-booklet/project-details-form";

export default function NewBookletPage() {
  return (
    <AppShell activeNavigation="new" crumb="وَسَاق / كراسة جديدة" title="كراسة جديدة">
      <ProjectDetailsForm />
    </AppShell>
  );
}
