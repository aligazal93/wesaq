"use client";

import { useState } from "react";

type Section = "profile" | "organization" | "notifications" | "security" | "appearance";

const sections: Array<{ id: Section; label: string; hint: string; icon: string }> = [
  { id: "profile", label: "الملف الشخصي", hint: "بياناتك الأساسية", icon: "م" },
  { id: "organization", label: "بيانات الجهة", hint: "معلومات المنشأة", icon: "ج" },
  { id: "notifications", label: "الإشعارات", hint: "تفضيلات التنبيهات", icon: "ت" },
  { id: "security", label: "الأمان", hint: "كلمة المرور والدخول", icon: "أ" },
  { id: "appearance", label: "المظهر", hint: "تخصيص الواجهة", icon: "ظ" },
];

const organizationFields = [["اسم الجهة", "أمانة منطقة الرياض"], ["نوع الجهة", "جهة حكومية"], ["الرقم الموحد", "7001234567"], ["البريد الرسمي", "info@riyadh.gov.sa"]];

export function SettingsPage() {
  const [active, setActive] = useState<Section>("profile");
  const [saved, setSaved] = useState(false);
  const [alerts, setAlerts] = useState({ email: true, status: true, weekly: false });

  function save() {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="mx-auto flex max-w-[1116px] flex-col gap-6">
      <header>
        <h1 className="m-0 text-2xl font-bold">إعدادات الحساب</h1>
        <p className="mb-0 mt-1.5 text-sm text-muted">تحكّم في بيانات حسابك وتفضيلات منصة وَسَاق.</p>
      </header>

      <div className="grid grid-cols-[240px_minmax(0,1fr)] items-start gap-5 max-[850px]:grid-cols-1">
        <nav className="grid gap-1 rounded-2xl border border-line bg-white p-2 shadow-card max-[850px]:flex max-[850px]:overflow-x-auto" aria-label="أقسام الإعدادات">
          {sections.map((item) => (
            <button key={item.id} type="button" onClick={() => setActive(item.id)} className={`flex items-center gap-3 rounded-xl border-0 p-3 text-right transition-colors max-[850px]:min-w-[180px] ${active === item.id ? "bg-[#ecefff] text-brand" : "bg-transparent text-muted hover:bg-canvas"}`}>
              <span className={`grid size-9 shrink-0 place-items-center rounded-[10px] text-xs font-bold ${active === item.id ? "bg-white" : "bg-canvas"}`}>{item.icon}</span>
              <span><strong className="block text-[13px]">{item.label}</strong><small className="mt-0.5 block text-[11px] text-[#80869f]">{item.hint}</small></span>
            </button>
          ))}
        </nav>

        <section className="min-h-[520px] overflow-hidden rounded-2xl border border-line bg-white shadow-card">
          <div className="p-7 max-[680px]:p-4">
            {active === "profile" && <Profile />}
            {active === "organization" && <FieldsSection title="بيانات الجهة" description="المعلومات الرسمية التي تظهر في الكراسات والتقارير." fields={organizationFields} />}
            {active === "security" && <FieldsSection title="الأمان وتسجيل الدخول" description="إدارة بيانات الدخول وحماية حسابك." fields={[["كلمة المرور", "••••••••••••"], ["آخر تسجيل دخول", "اليوم، 09:42 صباحاً"]]} />}
            {active === "notifications" && <Notifications values={alerts} setValues={setAlerts} />}
            {active === "appearance" && <Appearance />}
          </div>
          <footer className="flex justify-end gap-2.5 border-t border-line px-7 py-4 max-[680px]:px-4">
            <button type="button" className="h-11 rounded-xl border-0 bg-canvas px-5 text-sm font-semibold text-muted">إلغاء</button>
            <button type="button" onClick={save} className={`h-11 min-w-[130px] rounded-xl border-0 px-5 text-sm font-semibold text-white transition-colors ${saved ? "bg-success" : "bg-brand"}`}>{saved ? "✓ تم الحفظ" : "حفظ التغييرات"}</button>
          </footer>
        </section>
      </div>
    </div>
  );
}

function Heading({ title, description }: { title: string; description: string }) {
  return <header className="border-b border-line pb-5"><h2 className="m-0 text-lg font-bold">{title}</h2><p className="mb-0 mt-1.5 text-[13px] text-muted">{description}</p></header>;
}

function Profile() {
  return <><Heading title="الملف الشخصي" description="حدّث معلوماتك الشخصية وبيانات التواصل."/><div className="flex items-center gap-3 py-6"><span className="grid size-14 place-items-center rounded-full bg-gradient-to-br from-brand to-[#7f8cff] text-xl font-bold text-white">م</span><div className="flex-1"><strong className="block text-sm">منيرة الشهراني</strong><small className="mt-1 block text-xs text-muted">مدير مشروع</small></div><button type="button" className="h-10 rounded-[10px] border-0 bg-[#ecefff] px-4 text-xs font-semibold text-brand">تغيير الصورة</button></div><FieldGrid fields={[["الاسم الأول", "منيرة"], ["اسم العائلة", "الشهراني"], ["البريد الإلكتروني", "munira@riyadh.gov.sa"], ["رقم الجوال", "+966 50 123 4567"], ["المسمى الوظيفي", "مدير مشروع"], ["الإدارة", "إدارة المشاريع"]]}/></>;
}

function FieldsSection({ title, description, fields }: { title:string; description:string; fields:string[][] }) { return <><Heading title={title} description={description}/><FieldGrid fields={fields}/></>; }
function FieldGrid({ fields }: { fields:string[][] }) { return <div className="grid grid-cols-2 gap-x-4 gap-y-5 py-6 max-[680px]:grid-cols-1">{fields.map(([label,value]) => <label className="grid gap-2 text-xs font-medium" key={label}>{label}<input defaultValue={value} className="h-12 rounded-xl border border-[#daddec] bg-[#f7f8fc] px-4 text-right text-sm font-normal text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"/></label>)}</div>; }

function Notifications({ values, setValues }: { values:Record<string,boolean>; setValues:React.Dispatch<React.SetStateAction<{ email:boolean; status:boolean; weekly:boolean }>> }) {
  const items = [["email","إشعارات البريد الإلكتروني","استلام ملخص بالتحديثات المهمة على بريدك"],["status","تحديثات حالة الكراسات","تنبيهك عند انتقال الكراسة إلى مرحلة جديدة"],["weekly","التذكيرات الأسبوعية","ملخص أسبوعي بالمهام التي تحتاج إجراءك"]];
  return <><Heading title="الإشعارات" description="اختر التنبيهات التي ترغب في استلامها."/><div className="py-2">{items.map(([key,title,text]) => <div className="flex items-center justify-between gap-5 border-b border-line py-5" key={key}><div><strong className="text-sm">{title}</strong><p className="mb-0 mt-1 text-xs text-muted">{text}</p></div><button type="button" role="switch" aria-checked={values[key]} onClick={() => setValues(v => ({...v,[key]:!v[key as keyof typeof v]}))} className={`h-6 w-11 shrink-0 rounded-full border-0 p-1 transition-colors ${values[key] ? "bg-brand" : "bg-[#c8cdd9]"}`}><span className={`block size-4 rounded-full bg-white shadow transition-transform ${values[key] ? "-translate-x-5" : ""}`}/></button></div>)}</div></>;
}

function Appearance() {
  return <><Heading title="المظهر" description="خصص طريقة ظهور منصة وَسَاق لك."/><div className="grid grid-cols-2 gap-4 py-6 max-[500px]:grid-cols-1"><button type="button" className="relative rounded-xl border-2 border-brand bg-white p-2 text-right"><span className="block h-24 rounded-lg border border-line bg-[linear-gradient(90deg,#01072c_22%,#f4f5fa_22%)]"/><strong className="mt-2 block text-sm">فاتح</strong><small className="text-xs text-muted">المظهر الافتراضي</small><i className="absolute bottom-4 left-3 grid size-5 place-items-center rounded-full bg-brand text-xs not-italic text-white">✓</i></button><button type="button" disabled className="rounded-xl border border-line bg-white p-2 text-right opacity-60"><span className="block h-24 rounded-lg border border-line bg-[linear-gradient(90deg,#070b20_22%,#191d2d_22%)]"/><strong className="mt-2 block text-sm">داكن</strong><small className="text-xs text-muted">قريباً</small></button></div><label className="grid max-w-sm gap-2 text-xs font-medium">لغة الواجهة<select defaultValue="ar" className="h-12 rounded-xl border border-[#daddec] bg-[#f7f8fc] px-4 text-sm outline-none"><option value="ar">العربية</option><option value="en">English</option></select></label></>;
}
