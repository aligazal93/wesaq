import { AppShell } from "@/components/layout/app-shell";
import { UploadBookletFlow } from "@/features/upload-booklet/upload-booklet-flow";

export default function UploadBookletPage() {
  return <AppShell activeNavigation="upload" crumb="وَسَاق / رفع كراسة جاهزة" title="رفع كراسة جاهزة" user={{ name: "ريم الدوسري", role: "موظف مشتريات" }}><UploadBookletFlow /></AppShell>;
}
