import type { ProjectDraft } from "./booklet-draft";
import type { QuantityItem } from "./quantity-data";
import type { ScopeSection } from "./scope-data";

export const PREVIOUS_BOOKLET_PRICE = "من الكراسة السابقة · حدّثها";

export type ImportedProject = Pick<ProjectDraft,
  "projectName" | "department" | "sector" | "duration" | "contractType" | "needDescription" | "estimatedBudget"
>;

export type OldBookletImport = {
  fileName: string;
  project: ImportedProject;
  previousLocation: string;
  quantities: QuantityItem[];
  scope: ScopeSection[];
  prices: Record<string, number>;
};

export const importedProjectLabels: Record<keyof ImportedProject, string> = {
  projectName: "اسم المنافسة",
  department: "الإدارة الطالبة",
  sector: "القطاع",
  duration: "مدة التنفيذ",
  contractType: "نوع العقد",
  needDescription: "وصف الاحتياج",
  estimatedBudget: "الميزانية التقديرية",
};

export function readNonnegativeNumber(value: string): number | undefined {
  const normalized = value.normalize("NFKC")
    .replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 15))
    .replace(/(?:ريال(?: سعودي)?|ر\.?\s*س\.?|SAR|SR|﷼)/gi, "")
    .replace(/[\s\u200e\u200f٬]/g, "")
    .replace(/،/g, ",").replace(/٫/g, ".");
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(normalized)) return;
  const amount = Number(normalized.replace(/,/g, ""));
  if (Number.isFinite(amount)) return amount;
}
