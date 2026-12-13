import Image from "next/image";
import Link from "next/link";
import { FigmaIcon } from "@/components/ui/icons";

export type NavigationKey = "home" | "booklets" | "new" | "tracking" | "settings";

const links: Array<{ key: NavigationKey; label: string; icon: string; href: string }> = [
  { key: "home", label: "الرئيسية", icon: "home", href: "/" },
  { key: "booklets", label: "كراساتي", icon: "file", href: "/booklets/SIM-2027-031/review" },
  { key: "new", label: "كراسة جديدة", icon: "plus", href: "/new-booklet" },
  { key: "tracking", label: "لوحة المتابعة", icon: "chart", href: "/tracking" },
  { key: "settings", label: "الإعدادات", icon: "settings", href: "/settings" },
];

export function Sidebar({ active, user = { name: "منيرة الشهراني", role: "مدير مشروع" } }: { active: NavigationKey; user?: { name: string; role: string } }) {
  return (
    <aside className="sticky top-0 col-start-2 row-start-1 flex h-screen flex-col justify-between bg-navy px-4 py-6 text-white [direction:rtl] max-[1050px]:px-3 max-[680px]:z-20 max-[680px]:h-[100dvh] max-[680px]:w-[68px] max-[680px]:overflow-y-auto max-[680px]:px-2 max-[680px]:py-3.5">
      <div className="max-[680px]:w-full">
        <Link className="flex h-[58px] items-start gap-2.5 pr-2 text-2xl font-bold max-[1050px]:justify-center max-[1050px]:p-0" href="/" aria-label="وَسَاق - الرئيسية">
          <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-coral max-[680px]:size-[38px]"><FigmaIcon name="brand-file" size={20} /></span>
          <strong className="max-[1050px]:hidden">وَسَاق</strong>
        </Link>
        <nav className="grid gap-1.5 max-[680px]:gap-2" aria-label="التنقل الرئيسي">
          {links.map((item) => (
            <Link className={`flex min-h-[42px] items-center gap-3 rounded-[10px] px-3.5 text-[15px] font-medium transition-colors max-[1050px]:justify-center max-[1050px]:px-0 max-[680px]:min-h-[46px] max-[680px]:rounded-[11px] ${active === item.key ? "bg-brand text-white" : "text-[#c9cef2] hover:bg-white/5"}`} href={item.href} key={item.key}>
              <FigmaIcon name={item.icon} size={20} /><span className="max-[1050px]:hidden">{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>
      <div className="flex items-center gap-3 rounded-xl bg-white/[.06] p-3 max-[1050px]:justify-center max-[680px]:px-1.5 max-[680px]:py-2">
        <Image alt="" className="max-[680px]:size-[38px]" height={40} src="/assets/figma/avatar.svg" width={40} />
        <div className="max-[1050px]:hidden"><strong className="block text-sm font-semibold">{user.name}</strong><small className="mt-0.5 block text-xs text-[#9399c8]">{user.role}</small></div>
      </div>
    </aside>
  );
}
