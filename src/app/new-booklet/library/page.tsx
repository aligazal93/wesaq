import { AppShell } from "@/components/layout/app-shell";
import { ScopeOfWork } from "@/features/new-booklet/scope-of-work";

export default function LibraryPage() {
  return <AppShell activeNavigation="new" crumb="وَسَاق / كراسة جديدة / البنود والشروط" title="مكتبة البنود"><ScopeOfWork /></AppShell>;
}
