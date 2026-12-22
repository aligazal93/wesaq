import { ProcurementCheck, UploadedBookletAnalysis, UploadMechanism } from "./types";
import rulesConfig from "@/config/rules.json";

export const RULE_THRESHOLDS = {
  approval: rulesConfig.thresholds.approval,
  economicParticipation: rulesConfig.thresholds.economicParticipation,
  mandatoryExemption: rulesConfig.thresholds.mandatoryExemption,
} as const;

export function procurementChecks(data: UploadedBookletAnalysis): ProcurementCheck[] {
  const brands = data.items.filter((item) => /\b(Herman\s+Miller|Samsung|Lenovo|HP|NetBotz|Fluke|Versiv|Cisco|Dell|Huawei|Schneider|Siemens)\b/i.test(item.description));
  const duplicates: Array<[number, number]> = [];
  data.items.forEach((item, index) => data.items.slice(index + 1).forEach((other) => {
    if (item.description.trim().toLowerCase() === other.description.trim().toLowerCase()) duplicates.push([item.no, other.no]);
  }));
  const vagueLocation = !data.location.trim() || /^(الرياض|جدة|الدمام|مكة|المدينة)$/.test(data.location.trim());
  return [
    brands.length ? { id: "brands", tone: "danger", title: "علامات تجارية أو موديلات", detail: `تحتاج البنود ${brands.map((x) => x.no).join("، ")} إلى صياغة محايدة.`, itemNos: brands.map((x) => x.no) } : { id: "brands", tone: "success", title: "العلامات التجارية", detail: "لم تُكتشف علامات تجارية أو موديلات مقيدة." },
    duplicates.length ? { id: "duplicates", tone: "warning", title: "بنود مكررة", detail: duplicates.map(([a, b]) => `البندان ${a} و${b}`).join("، "), itemNos: duplicates.flat() } : { id: "duplicates", tone: "success", title: "التكرار", detail: "لا توجد بنود متطابقة." },
    vagueLocation ? { id: "location", tone: "warning", title: "مكان التنفيذ غير كافٍ", detail: "أضف موقعًا تفصيليًا بدل اسم المدينة فقط." } : { id: "location", tone: "success", title: "مكان التنفيذ", detail: "مكان التنفيذ محدد بصورة كافية." },
  ];
}

export function evaluateUploadMechanisms(data: UploadedBookletAnalysis): UploadMechanism[] {
  const high = data.estimatedValue >= RULE_THRESHOLDS.approval;
  const hasMandatory = data.items.some((item) => item.listed);
  const worksOrServices = data.contractType === "أعمال" || data.contractType === "خدمات";
  const economic = data.estimatedValue >= RULE_THRESHOLDS.economicParticipation && data.foreignContractorExpected === true;
  return [
    { id: "mandatory", label: "القائمة الإلزامية", status: hasMandatory ? "applies" : "not-applies", reason: hasMandatory ? "توجد بنود مطابقة للقائمة الإلزامية." : "لا توجد بنود مطابقة.", reference: "القائمة الإلزامية للجهات الحكومية", annexes: hasMandatory ? ["ملحق القائمة الإلزامية"] : [] },
    { id: "national", label: "التفضيل السعري للمنتج الوطني (10%)", status: "applies", reason: "ينطبق على جميع المنافسات.", reference: "لائحة تفضيل المحتوى المحلي والمنشآت الصغيرة والمتوسطة", annexes: ["ملحق التفضيل السعري للمنتج الوطني"] },
    { id: "sme", label: "تفضيل المنشآت الصغيرة والمتوسطة", status: data.estimatedValue < RULE_THRESHOLDS.approval ? "applies" : "not-applies", reason: data.estimatedValue < RULE_THRESHOLDS.approval ? "القيمة أقل من 25 مليون ريال شاملة الضريبة." : "القيمة 25 مليون ريال أو أكثر.", reference: "لائحة تفضيل المحتوى المحلي والمنشآت الصغيرة والمتوسطة", annexes: data.estimatedValue < RULE_THRESHOLDS.approval ? ["ملحق تفضيل المنشآت الصغيرة والمتوسطة"] : [] },
    { id: "additional", label: "التفضيل الإضافي (حتى 20%)", status: data.contractType === "توريد" ? "decision" : "not-applies", reason: data.contractType === "توريد" ? "عقد توريد؛ تحدد اللجنة تطبيق النسبة." : "يطبق على عقود التوريد فقط.", reference: "ضوابط التفضيل الإضافي للمنتج الوطني", annexes: [] },
    { id: "weight", label: "وزن المحتوى المحلي في التقييم المالي (مستوى المنشأة)", status: worksOrServices && high ? "decision" : "not-applies", reason: worksOrServices && high ? "عقد خدمات/أعمال بقيمة 25 مليون ريال أو أكثر؛ تحدد الهيئة الوزن أو الحد الأدنى." : "لا تنطبق شروط القيمة ونوع العقد.", reference: "آلية وزن المحتوى المحلي في التقييم المالي", annexes: worksOrServices && high ? ["ملحق وزن المحتوى المحلي في التقييم المالي"] : [] },
    { id: "minimum", label: "الحد الأدنى للمحتوى المحلي", status: worksOrServices && high ? "decision" : "not-applies", reason: worksOrServices && high ? "بديل عن الوزن، وتحدد الهيئة النسبة من الدراسة." : "لا تنطبق شروط القيمة ونوع العقد.", reference: "آلية الحد الأدنى المطلوب للمحتوى المحلي", annexes: worksOrServices && high ? ["ملحق الحد الأدنى المطلوب للمحتوى المحلي"] : [] },
    { id: "economic", label: "المشاركة الاقتصادية", status: economic ? "decision" : "not-applies", reason: economic ? "القيمة 100 مليون ريال أو أكثر والمقاول المتوقع أجنبي؛ يلزم إفادة الهيئة." : "تتطلب قيمة 100 مليون فأكثر ومقاولًا أجنبيًا متوقعًا.", reference: "ضوابط المشاركة الاقتصادية", annexes: economic ? ["ملحق المشاركة الاقتصادية", "نموذج الالتزام بالمشاركة الاقتصادية"] : [] },
  ];
}
