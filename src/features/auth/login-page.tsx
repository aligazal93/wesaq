"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

const benefits = [
  { icon: "login-check", text: "مطابقة القائمة الإلزامية ورموز اعتماد" },
  { icon: "login-search", text: "فحص نص الكراسة والملاحق والضمانات" },
  { icon: "login-arrow", text: "مسار موحّد من مدير المشروع إلى الهيئة" },
];

const demoRoles = [
  { label: "مكتب المشاريع", href: "/booklets/SIM-2027-031/review" },
  { label: "مدير مشروع", href: "/" },
  { label: "موظف المشتريات", href: "/booklets/SIM-2027-031" },
  { label: "مدير المشتريات", href: "/booklets/SIM-2027-031" },
];

export function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  function login(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    router.push("/");
  }

  return (
    <main className="grid min-h-screen grid-cols-[760px_minmax(0,1fr)] bg-canvas [direction:ltr] max-[1180px]:grid-cols-[minmax(440px,1fr)_minmax(420px,1fr)] max-[850px]:flex max-[850px]:min-h-[100dvh] max-[850px]:flex-col">
      <section className="relative min-h-[900px] overflow-hidden bg-navy text-white [direction:rtl] max-[850px]:min-h-[300px] max-[850px]:px-7 max-[850px]:py-[34px] max-[480px]:min-h-[270px] max-[480px]:px-5 max-[480px]:py-7" aria-label="عن منصة وساق">
        <Image alt="" className="object-cover object-center max-[850px]:opacity-65" fill priority src="/assets/figma/login-decor.svg" />
        <Image alt="" className="absolute -bottom-[120px] -left-[110px] size-[380px] max-[850px]:-bottom-[110px] max-[850px]:-left-[70px] max-[850px]:size-[220px]" height={380} priority src="/assets/figma/login-brand-orb.svg" width={380} />
        <div className="relative z-[1] mx-auto mt-[255px] flex w-[560px] flex-col items-start gap-6 max-[1180px]:mx-[60px] max-[1180px]:mt-[210px] max-[1180px]:w-auto max-[850px]:m-0 max-[850px]:w-full max-[850px]:gap-4">
          <div className="flex items-center gap-3.5"><span className="grid size-[52px] place-items-center rounded-[14px] bg-coral max-[850px]:size-11"><Image alt="" height={28} src="/assets/figma/login-logo.svg" width={28} /></span><strong className="text-[40px] leading-none max-[850px]:text-[30px]">وَسَاق</strong></div>
          <h1 className="m-0 text-[46px] font-bold leading-tight max-[1180px]:text-[38px] max-[850px]:text-[30px] max-[480px]:text-[26px]">كراسة متّسقة من أول مرة</h1>
          <p className="m-0 w-[520px] text-lg leading-[1.65] text-[#c9cef2] max-[1180px]:w-auto max-[850px]:text-[15px] max-[480px]:text-sm">مساعد بالذكاء الاصطناعي يبني جدول الكميات ويطابقه مع القائمة الإلزامية، ويفحص الكراسة قبل أن تصل للمشتريات.</p>
          <ul className="m-0 grid list-none gap-3.5 p-0 max-[850px]:hidden">{benefits.map((item) => <li className="flex items-center gap-3 text-base font-medium" key={item.text}><span className="grid size-9 place-items-center rounded-[10px] bg-coral/15"><Image alt="" height={20} src={`/assets/figma/${item.icon}.svg`} width={20} /></span>{item.text}</li>)}</ul>
        </div>
        <small className="absolute bottom-[38px] right-[100px] z-[1] text-[13px] text-[#9399c8] max-[850px]:bottom-[22px] max-[850px]:right-7 max-[850px]:text-[11px]">نموذج أولي · بيانات اصطناعية للمحاكاة</small>
      </section>

      <section className="flex min-w-0 items-start justify-center px-10 pb-10 pt-[93px] text-right [direction:rtl] max-[1180px]:px-7 max-[850px]:px-5 max-[850px]:pb-11 max-[850px]:pt-[34px] max-[480px]:px-4 max-[480px]:pb-9 max-[480px]:pt-7" dir="rtl">
        <form className="flex w-[420px] flex-col items-stretch gap-[22px] text-right [direction:rtl] max-[850px]:w-full max-[850px]:max-w-[460px] max-[480px]:gap-[18px]" dir="rtl" onSubmit={login}>
          <header className="text-right [direction:rtl]">
            <h2 className="m-0 text-[32px] font-bold max-[480px]:text-[27px]">تسجيل الدخول</h2>
            <p className="mt-[7px] text-base text-muted max-[480px]:text-sm">ادخل بحسابك الموحّد في الجهة للمتابعة</p>
          </header>
          <button className="h-[54px] w-full rounded-xl border-0 bg-navy text-base font-semibold text-white" onClick={() => router.push("/")} type="button">الدخول بالحساب الموحّد (SSO)</button>
          <div className="flex items-center gap-3 text-[13px] text-[#80869f]"><span className="h-px flex-1 bg-[#dcdfec]" />أو<span className="h-px flex-1 bg-[#dcdfec]" /></div>

          <div className="flex flex-col items-stretch gap-2 text-sm font-medium text-[#0b1033] [direction:rtl]">
            <label className="self-start text-right" htmlFor="login-email">البريد الوظيفي</label>
            <div className="flex h-[52px] items-center gap-2.5 rounded-xl border border-[#daddec] bg-[#f7f8fc] px-4 [direction:rtl] focus-within:border-brand focus-within:ring-[3px] focus-within:ring-brand/10">
              <Image alt="" aria-hidden="true" height={20} src="/assets/figma/login-mail.svg" width={20} />
              <input className="min-w-0 flex-1 border-0 bg-transparent text-right text-[15px] font-normal text-[#0b1033] outline-none placeholder:text-right placeholder:text-[#80869f]" autoComplete="email" dir="rtl" id="login-email" name="email" placeholder="name@entity.gov.sa" required type="email" />
            </div>
          </div>

          <div className="flex flex-col items-stretch gap-2 text-sm font-medium text-[#0b1033] [direction:rtl]">
            <label className="self-start text-right" htmlFor="login-password">كلمة المرور</label>
            <div className="flex h-[52px] items-center gap-2.5 rounded-xl border border-[#daddec] bg-[#f7f8fc] py-0 pl-2.5 pr-4 [direction:rtl] focus-within:border-brand focus-within:ring-[3px] focus-within:ring-brand/10">
              <input className="min-w-0 flex-1 border-0 bg-transparent text-right text-[15px] font-normal text-[#0b1033] outline-none placeholder:text-right placeholder:text-[#80869f]" autoComplete="current-password" dir="rtl" id="login-password" minLength={6} name="password" placeholder="••••••••••" required type={showPassword ? "text" : "password"} />
              <button
                aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                aria-pressed={showPassword}
                className="grid size-9 shrink-0 place-items-center rounded-[9px] border-0 bg-transparent p-0 text-[#68708e] hover:bg-[#ecefff] hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
                onClick={() => setShowPassword((value) => !value)}
                title={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                type="button"
              >
                <EyeIcon crossed={showPassword} />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-[15px] text-sm [direction:rtl] max-[480px]:items-start max-[480px]:flex-col"><label className="flex items-center gap-2"><input className="size-[18px] accent-brand" type="checkbox" /> تذكّرني</label><button className="border-0 bg-transparent text-sm font-medium text-brand" type="button">نسيت كلمة المرور؟</button></div>
          <button className="h-[54px] w-full rounded-xl border-0 bg-brand text-base font-semibold text-white" type="submit">دخول</button>

          <div className="rounded-2xl border border-line bg-white px-5 py-[18px]"><strong className="mb-3 block text-sm">للعرض: ادخل مباشرة بأحد الأدوار</strong><div className="flex flex-wrap gap-2">{demoRoles.map((role) => <button className="h-10 rounded-full border border-[#daddec] bg-white px-4 text-sm font-medium text-[#0b1033] hover:border-brand hover:text-brand max-[480px]:min-w-0 max-[480px]:flex-[1_1_calc(50%_-_8px)] max-[480px]:px-2.5 max-[480px]:text-xs" key={role.label} onClick={() => router.push(role.href)} type="button">{role.label}</button>)}</div></div>
          <p className="m-0 text-[13px] text-[#80869f] max-[480px]:text-center">تحتاج مساعدة؟ تواصل مع الدعم الفني</p>
        </form>
      </section>
    </main>
  );
}

function EyeIcon({ crossed }: { crossed: boolean }) {
  return (
    <svg aria-hidden="true" fill="none" height="21" viewBox="0 0 24 24" width="21">
      <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="2.7" stroke="currentColor" strokeWidth="1.8" />
      {crossed && <path d="m4 4 16 16" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />}
    </svg>
  );
}
