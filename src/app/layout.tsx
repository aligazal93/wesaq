import type { Metadata } from "next";
import { Readex_Pro } from "next/font/google";
import "./globals.css";

const readex = Readex_Pro({
  subsets: ["arabic", "latin"],
  display: "swap",
  variable: "--font-readex",
});

export const metadata: Metadata = {
  title: "وَسَاق | مساعد الكراسة الذكي",
  description: "منصة ذكية لإعداد كراسات المنافسات الحكومية وفحصها",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body className={readex.variable}>{children}</body>
    </html>
  );
}
