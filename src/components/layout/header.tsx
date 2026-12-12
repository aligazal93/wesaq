import { FigmaIcon } from "@/components/ui/icons";

type HeaderProps = { crumb: string; title: string };

export function Header({ crumb, title }: HeaderProps) {
  return (
    <header className="topbar">
      <div className="breadcrumbs"><small>{crumb}</small><strong>{title}</strong></div>
      <div className="topbar-actions">
        <span className="ai-status">الذكاء الاصطناعي مفعّل <FigmaIcon name="spark" size={16} /></span>
        <button className="icon-button" type="button" aria-label="الإشعارات"><FigmaIcon name="bell" size={20} /></button>
        <label className="search"><input aria-label="البحث" placeholder="ابحث برقم الكراسة أو البند" /><FigmaIcon name="search" size={18} /></label>
      </div>
    </header>
  );
}
