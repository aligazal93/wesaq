import type { Metadata } from "next";
import { LoginPage } from "@/features/auth/login-page";

export const metadata: Metadata = { title: "تسجيل الدخول | وَسَاق" };

export default function LoginRoute() {
  return <LoginPage />;
}
