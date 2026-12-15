import { AppShell } from "@/components/layout/app-shell"; import { SavedBookletFile } from "@/features/booklets/saved-booklet-file";
export default function Page({params}:{params:{id:string}}){return <AppShell activeNavigation="booklets" crumb={`وَسَاق / كراساتي / ${params.id}`} title="ملف الكراسة"><SavedBookletFile id={params.id}/></AppShell>}
