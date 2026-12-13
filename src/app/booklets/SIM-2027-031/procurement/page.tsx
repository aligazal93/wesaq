import { AppShell } from "@/components/layout/app-shell"; import { ProcurementReviewStage } from "@/features/booklets/procurement-stages";
export default function Page(){return <AppShell activeNavigation="booklets" crumb="وَسَاق / كراساتي / SIM-2027-031" title="مراجعة الكراسة" user={{name:"ريم الدوسري",role:"موظف المشتريات"}}><ProcurementReviewStage/></AppShell>}
