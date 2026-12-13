import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { TrackingDashboard } from "@/features/tracking/tracking-dashboard";

export const metadata: Metadata = { title: "لوحة المتابعة | وَسَاق" };

export default function TrackingPage() {
  return <AppShell activeNavigation="tracking" crumb="وَسَاق / لوحة المتابعة" title="لوحة المتابعة" user={{ name: "عبدالله الحربي", role: "مدير إدارة المشتريات" }}>
    <TrackingDashboard /></AppShell>;
}
