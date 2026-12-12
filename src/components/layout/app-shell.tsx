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
    <div className="app-shell text-start">
      <Sidebar active={activeNavigation} user={user} />
      <div className="app-main">
        <Header crumb={crumb} title={title} />
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
