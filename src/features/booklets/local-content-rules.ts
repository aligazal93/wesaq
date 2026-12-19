import { ProjectDraft } from "@/features/new-booklet/booklet-draft";
import { QuantityItem } from "@/features/new-booklet/quantity-data";

export type RuleStatus = "applies" | "not-applies" | "decision";
export type MechanismDecision = { id: string; label: string; status: RuleStatus; reason: string; reference: string };
export type LocalContentDecision = {
  mechanisms: MechanismDecision[];
  annexes: string[];
  additionalPreference?: boolean;
  selectedMechanismIds?: string[];
  customMechanism?: string;
  decidedAt: string;
};

export function evaluateLocalContent(project: ProjectDraft, total: number, quantities: QuantityItem[], additionalPreference?: boolean) {
  const hasMandatory = quantities.some((item) => item.mandatoryStatus === "listed" && item.mandatoryCode);
  const supply = project.contractType === "توريد";
  const servicesOrWorks = project.contractType === "خدمات" || project.contractType === "أعمال";
  const highValue = total >= 25_000_000;
  const economicParticipation = total >= 100_000_000 && project.isForeignContractor === "نعم";
  const weightApplies = servicesOrWorks && highValue;

  const mechanisms: MechanismDecision[] = [
    { id: "mandatory-list", label: "القائمة الإلزامية", status: hasMandatory ? "applies" : "not-applies", reason: hasMandatory ? "تحتوي الكراسة على بند واحد أو أكثر مرتبط بالقائمة الإلزامية." : "لا يوجد بند معتمد مرتبط بالقائمة الإلزامية.", reference: "القائمة الإلزامية للجهات الحكومية — أكتوبر 2026" },
    { id: "national-price", label: "التفضيل السعري للمنتج الوطني (10%)", status: "applies", reason: "تنطبق آلية التفضيل السعري للمنتج الوطني وفق القاعدة المعتمدة للمنافسة.", reference: "لائحة تفضيل المحتوى المحلي والمنشآت الصغيرة والمتوسطة" },
    { id: "sme", label: "تفضيل المنشآت الصغيرة والمتوسطة", status: "applies", reason: "تنطبق آلية تفضيل المنشآت الصغيرة والمتوسطة.", reference: "لائحة تفضيل المحتوى المحلي والمنشآت الصغيرة والمتوسطة" },
    { id: "additional", label: "التفضيل الإضافي (حتى 20%)", status: supply ? additionalPreference === undefined ? "decision" : additionalPreference ? "applies" : "not-applies" : "not-applies", reason: supply ? additionalPreference === undefined ? "عقد توريد؛ يلزم قرار موظف المنافسات بتطبيقها أو عدم تطبيقها." : `عقد توريد؛ قرر الموظف ${additionalPreference ? "تطبيق" : "عدم تطبيق"} الآلية.` : "لا تنطبق على عقود الخدمات أو الأعمال.", reference: "ضوابط التفضيل الإضافي للمنتج الوطني" },
    { id: "weight", label: "وزن المحتوى المحلي في التقييم المالي", status: weightApplies ? "applies" : "not-applies", reason: weightApplies ? "عقد خدمات/أعمال وقيمته 25 مليون ريال أو أكثر." : supply ? "لا تنطبق على عقود التوريد." : "القيمة أقل من 25 مليون ريال.", reference: "آلية وزن المحتوى المحلي في التقييم المالي" },
    { id: "minimum", label: "الحد الأدنى للمحتوى المحلي", status: weightApplies ? "applies" : "not-applies", reason: weightApplies ? "عقد خدمات/أعمال وقيمته 25 مليون ريال أو أكثر." : supply ? "لا ينطبق على عقود التوريد." : "القيمة أقل من 25 مليون ريال.", reference: "آلية الحد الأدنى المطلوب للمحتوى المحلي" },
    { id: "economic", label: "المشاركة الاقتصادية", status: economicParticipation ? "applies" : "not-applies", reason: economicParticipation ? "القيمة 100 مليون ريال أو أكثر والمقاول المتوقع أجنبي." : "تتطلب قيمة 100 مليون ريال أو أكثر ومقاولًا أجنبيًا.", reference: "ضوابط المشاركة الاقتصادية" },
  ];

  const annexes: string[] = [];
  if (hasMandatory) annexes.push("ملحق القائمة الإلزامية");
  annexes.push("ملحق التفضيل السعري للمنتج الوطني");
  if (weightApplies) annexes.push(total < 400_000_000 ? "الملحق 10 — وزن المحتوى المحلي" : "الملحق 11 — وزن المحتوى المحلي للمشروعات الكبرى");
  if (weightApplies) annexes.push("الملحق 9 — الحد الأدنى المطلوب للمحتوى المحلي");
  if (economicParticipation) annexes.push("الملحق 12 — المشاركة الاقتصادية", "الملحق 13 — نموذج الالتزام بالمشاركة الاقتصادية");

  return { mechanisms, annexes, highValue, economicParticipation };
}
