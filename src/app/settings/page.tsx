import { AppShell } from "@/components/layout/app-shell";
import { SettingsPage } from "@/features/settings/settings-page";

export default function Settings() {
  return (
    <AppShell activeNavigation="settings" crumb="وَسَاق / الإعدادات" title="الإعدادات">
      <SettingsPage />
    </AppShell>
  );
}
