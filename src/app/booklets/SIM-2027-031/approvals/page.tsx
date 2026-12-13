import { AppShell } from "@/components/layout/app-shell"; import { AuthorityApprovals } from "@/features/booklets/booklet-workflow";
export default function Page(){return <AppShell activeNavigation="booklets" crumb="وَسَاق / كراساتي / SIM-2027-031" title="الموافقات والإرسال" user={{name:"ريم الدوسري",role:"موظف المشتريات"}}><AuthorityApprovals/></AppShell>}
