import { AppShell } from "@/components/layout/app-shell";
import { BookletFile } from "@/features/booklets/booklet-file";

export default function BookletFilePage() {
  return <AppShell activeNavigation="booklets" crumb="وَسَاق / كراساتي / SIM-2027-031" title="ملف الكراسة" user={{ name: "ريم الدوسري", role: "موظف المشتريات" }}><BookletFile /></AppShell>;
}
