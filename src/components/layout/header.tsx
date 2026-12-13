import { FigmaIcon } from "@/components/ui/icons";

type HeaderProps = { crumb: string; title: string };

export function Header({ crumb, title }: HeaderProps) {
  return (
    <header className="flex h-[72px] items-center justify-between gap-5 border-b border-line bg-white px-8 max-[1050px]:px-[22px] max-[680px]:min-h-28 max-[680px]:h-auto max-[680px]:flex-wrap max-[680px]:gap-2.5 max-[680px]:px-3.5 max-[680px]:py-3">
      <div className="flex flex-col items-start gap-0.5 max-[680px]:w-full"><small className="text-xs text-[#80869f] max-[680px]:hidden">{crumb}</small><strong className="text-xl font-bold max-[680px]:text-lg">{title}</strong></div>
      <div className="flex items-center gap-3 [direction:rtl] max-[680px]:w-full max-[680px]:gap-2">
        <span className="flex h-8 items-center gap-1.5 rounded-full bg-[#ecefff] px-3 text-[13px] font-medium text-success max-[680px]:hidden">الذكاء الاصطناعي مفعّل <FigmaIcon name="spark" size={16} /></span>
        <button className="grid size-10 shrink-0 place-items-center rounded-full border-0 bg-canvas" type="button" aria-label="الإشعارات"><FigmaIcon name="bell" size={20} /></button>
        <label className="flex h-10 w-[260px] items-center gap-2 rounded-[10px] bg-canvas px-3 text-[#80869f] max-[680px]:min-w-0 max-[680px]:flex-1"><input className="w-full min-w-0 border-0 bg-transparent text-right text-[13px] text-ink outline-none placeholder:text-[#80869f] max-[680px]:text-xs" aria-label="البحث" placeholder="ابحث برقم الكراسة أو البند" /><FigmaIcon name="search" size={18} /></label>
      </div>
    </header>
  );
}
