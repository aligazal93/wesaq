export type BookletStatus = "returned" | "procurement" | "pmo" | "authority" | "approved";

export type Booklet = {
  id: string;
  name: string;
  estimatedValue: number;
  status: BookletStatus;
  updatedAt: string;
};

export const dashboardStats = [
  { label: "كراساتي النشطة", value: 3, tone: "primary" },
  { label: "بانتظار إجرائي", value: 2, tone: "warning" },
  { label: "معادة للتعديل", value: 1, tone: "danger" },
  { label: "معتمدة هذا العام", value: 5, tone: "success" },
] as const;

export const booklets: Booklet[] = [
  { id: "SIM-2027-031", name: "توريد تجهيزات قاعة التدريب ومركز العمليات", estimatedValue: 27500000, status: "returned", updatedAt: "اليوم" },
  { id: "RFP-SIM-101", name: "توريد وتركيب تجهيزات مركز بيانات مصغر", estimatedValue: 38000000, status: "procurement", updatedAt: "أمس" },
  { id: "RFP-SIM-103", name: "خدمات صيانة وتشغيل المباني", estimatedValue: 12500000, status: "pmo", updatedAt: "قبل 3 أيام" },
  { id: "RFP-SIM-102", name: "توريد أثاث مكتبي", estimatedValue: 3200000, status: "approved", updatedAt: "قبل أسبوع" },
];

export const statusLabels: Record<BookletStatus, string> = {
  returned: "أُعيدت للتعديل",
  procurement: "مراجعة موظف المشتريات",
  pmo: "لدى PMO",
  authority: "لدى الهيئة",
  approved: "معتمدة للطرح",
};
