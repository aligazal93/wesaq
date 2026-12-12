import Image from "next/image";
import Link from "next/link";
import { FigmaIcon } from "@/components/ui/icons";

export type NavigationKey = "home" | "booklets" | "new" | "tracking" | "settings";

const links: Array<{ key: NavigationKey; label: string; icon: string; href: string }> = [
  { key: "home", label: "الرئيسية", icon: "home", href: "/" },
  { key: "booklets", label: "كراساتي", icon: "file", href: "/booklets/SIM-2027-031" },
  { key: "new", label: "كراسة جديدة", icon: "plus", href: "/new-booklet" },
  { key: "tracking", label: "لوحة المتابعة", icon: "chart", href: "#tracking" },
  { key: "settings", label: "الإعدادات", icon: "settings", href: "#settings" },
];

export function Sidebar({ active, user = { name: "منيرة الشهراني", role: "مدير مشروع" } }: { active: NavigationKey; user?: { name: string; role: string } }) {
  return (
    <aside className="sidebar">
      <div>
        <Link className="brand" href="/" aria-label="وَسَاق - الرئيسية">
          <span className="brand-logo"><FigmaIcon name="brand-file" size={20} /></span>
          <strong>وَسَاق</strong>
        </Link>
        <nav className="nav-list" aria-label="التنقل الرئيسي">
          {links.map((item) => (
            <Link className={`nav-item${active === item.key ? " active" : ""}`} href={item.href} key={item.key}>
              <FigmaIcon name={item.icon} size={20} /><span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>
      <div className="user-card">
        <Image alt="" height={40} src="/assets/figma/avatar.svg" width={40} />
        <div><strong>{user.name}</strong><small>{user.role}</small></div>
      </div>
    </aside>
  );
}
