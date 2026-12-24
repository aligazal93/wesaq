import { ProcurementCheck, UploadedBookletAnalysis, UploadMechanism } from "./types";
import rulesConfig from "@/config/rules.json";
import { containsProcurementBrand, locationNeedsReview } from "@/features/new-booklet/imported-procurement";

export const RULE_THRESHOLDS = {
  approval: rulesConfig.thresholds.approval,
  mandatoryExemption: rulesConfig.thresholds.mandatoryExemption,
} as const;

export function procurementChecks(data: UploadedBookletAnalysis): ProcurementCheck[] {
  const brands = data.items.filter((item) => [item.description, item.specifications ?? ""].some(containsProcurementBrand));
  const duplicates: Array<[number, number]> = [];
  data.items.forEach((item, index) => data.items.slice(index + 1).forEach((other) => {
    if (item.description.trim().toLowerCase() === other.description.trim().toLowerCase()
      && (item.specifications ?? "").trim().toLowerCase() === (other.specifications ?? "").trim().toLowerCase()) duplicates.push([item.no, other.no]);
  }));
  const location = data.location.trim();
  const locationCheck: ProcurementCheck = { id: "location", title: "مكان التنفيذ", tone: "success", detail: "مكان التنفيذ محدد بصورة كافية." };
  if (!location) {
    locationCheck.tone = "warning";
    locationCheck.detail = "مكان التنفيذ غير محدد";
  } else if (locationNeedsReview(location)) {
    locationCheck.tone = "warning";
    locationCheck.title = "مكان التنفيذ غير كافٍ";
    locationCheck.detail = "أضف موقعًا تفصيليًا بدل اسم المدينة فقط.";
  }
  return [
    brands.length ? { id: "brands", tone: "danger", title: "علامات تجارية أو موديلات", detail: `تحتاج البنود ${brands.map((x) => x.no).join("، ")} إلى صياغة محايدة.`, itemNos: brands.map((x) => x.no) } : { id: "brands", tone: "success", title: "العلامات التجارية", detail: "لم تُكتشف علامات تجارية أو موديلات مقيدة." },
    duplicates.length ? { id: "duplicates", tone: "warning", title: "بنود مكررة", detail: duplicates.map(([a, b]) => `البندان ${a} و${b}`).join("، "), itemNos: duplicates.flat() } : { id: "duplicates", tone: "success", title: "التكرار", detail: "لا توجد بنود متطابقة." },
    locationCheck,
  ];
}

export function evaluateUploadMechanisms(data: UploadedBookletAnalysis): UploadMechanism[] {
  const high = data.estimatedValue >= RULE_THRESHOLDS.approval;
  const hasMandatory = data.items.some((item) => item.listed);
  const worksOrServices = data.contractType === "أعمال" || data.contractType === "خدمات";
  const sme = worksOrServices && !high;
  return [
    { id: "mandatory", label: "القائمة الإلزامية", status: hasMandatory ? "applies" : "not-applies", reason: hasMandatory ? "توجد بنود مطابقة للقائمة الإلزامية." : "لا توجد بنود مطابقة.", reference: "القائمة الإلزامية للجهات الحكومية", annexes: hasMandatory ? [rulesConfig.annexes.mandatoryList] : [] },
    { id: "national", label: "التفضيل السعري للمنتج الوطني (10%)", status: "applies", reason: "ينطبق على جميع المنافسات.", reference: "لائحة تفضيل المحتوى المحلي والمنشآت الصغيرة والمتوسطة", annexes: [rulesConfig.annexes.pricePreference] },
    { id: "sme", label: "تفضيل المنشآت الصغيرة والمتوسطة", status: sme ? "applies" : "not-applies", reason: sme ? "عقد خدمات أو أعمال بقيمة أقل من 25 مليون ريال شاملة الضريبة." : data.contractType === "توريد" ? "لا تنطبق على عقود التوريد مهما كانت القيمة." : "القيمة 25 مليون ريال أو أكثر.", reference: "لائحة تفضيل المحتوى المحلي والمنشآت الصغيرة والمتوسطة", annexes: [] },
    { id: "additional", label: "التفضيل الإضافي (حتى 20%)", status: data.contractType === "توريد" ? "decision" : "not-applies", reason: data.contractType === "توريد" ? "عقد توريد؛ تحدد اللجنة تطبيق النسبة." : "يطبق على عقود التوريد فقط.", reference: "ضوابط التفضيل الإضافي للمنتج الوطني", annexes: [] },
    { id: "weight", label: "وزن المحتوى المحلي في التقييم المالي (مستوى المنشأة)", status: worksOrServices && high ? "decision" : "not-applies", reason: worksOrServices && high ? "عقد خدمات أو أعمال بقيمة 25 مليون ريال أو أكثر؛ تحدد الهيئة الوزن أو الحد الأدنى." : "لا تنطبق شروط القيمة ونوع العقد.", reference: "آلية وزن المحتوى المحلي في التقييم المالي", annexes: worksOrServices && high ? [rulesConfig.annexes.weight] : [] },
    { id: "minimum", label: "الحد الأدنى للمحتوى المحلي", status: worksOrServices && high ? "decision" : "not-applies", reason: worksOrServices && high ? "بديل عن الوزن، وتحدد الهيئة النسبة من دراسة الحد الأدنى." : "لا تنطبق شروط القيمة ونوع العقد.", reference: "آلية الحد الأدنى المطلوب للمحتوى المحلي", annexes: worksOrServices && high ? [rulesConfig.annexes.minimum] : [] },
  ];
}

export function requiresAuthorityReferral(data: UploadedBookletAnalysis) {
  return data.estimatedValue >= RULE_THRESHOLDS.approval;
}
