import { Header } from "./header";
import { Sidebar, type NavigationKey } from "./sidebar";

type AppShellProps = {
  children: React.ReactNode;
  activeNavigation?: NavigationKey;
  crumb?: string;
  title?: string;
  user?: { name: string; role: string };
};

export function AppShell({
  children,
  activeNavigation = "home",
  crumb = "وَسَاق / الرئيسية",
  title = "الرئيسية",
  user,
}: AppShellProps) {
  return (
    <div className="grid min-h-screen grid-cols-[minmax(0,1fr)_260px] [direction:ltr] max-[1050px]:grid-cols-[minmax(0,1fr)_84px] max-[680px]:block max-[680px]:min-h-[100dvh] max-[680px]:pb-[68px]">
      <Sidebar active={activeNavigation} user={user} />
      <div className="col-start-1 row-start-1 min-w-0 [direction:rtl] max-[680px]:w-full">
        <Header crumb={crumb} title={title} />
        <main className="p-8 max-[1050px]:p-6 max-[680px]:w-full max-[680px]:min-w-0 max-[680px]:overflow-x-hidden max-[680px]:px-3 max-[680px]:pb-6 max-[680px]:pt-4">{children}</main>
      </div>
    </div>
  );
}
