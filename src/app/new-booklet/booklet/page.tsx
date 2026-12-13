import { AppShell } from "@/components/layout/app-shell";
import { FullBooklet } from "@/features/new-booklet/full-booklet";

export default function FullBookletPage() {
  return <AppShell activeNavigation="new" crumb="وَسَاق / كراسة جديدة / الكراسة الكاملة" title="الكراسة الكاملة"><FullBooklet /></AppShell>;
}
