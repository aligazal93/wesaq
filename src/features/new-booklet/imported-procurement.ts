import type { QuantityItem } from "./quantity-data";

const brandModels = [
  /\bHerman\s+Miller(?:\s+Aeron)?\b/gi,
  /\bSamsung\b/gi,
  /\bLenovo(?:\s+ThinkPad(?:\s+[A-Z]+[0-9][A-Z0-9-]*)?)?\b/gi,
  /\bHP(?:\s+LaserJet(?:\s+Pro)?)?\b/gi,
  /\b(?:Fluke\s+)?Versiv(?:\s+DSX-8000)?\b/gi,
  /\b(?:NetBotz|Fluke|Cisco|Dell|Huawei|Schneider|Siemens)\b/gi,
  /(?:سامسونج|لينوفو|هيرمان ميلر|هواوي|سيسكو)/g,
];

function removeBrands(text: string) {
  return brandModels.reduce((value, brand) => value.replace(brand, ""), text);
}

export const brandApprovalWarning = "الكراسة فيها أسماء شركات، تبي تكمل؟";

export function containsProcurementBrand(value: string) {
  return removeBrands(value) !== value;
}

export function hasProcurementBrand(row: QuantityItem) {
  return [row.item, row.specifications].some(containsProcurementBrand);
}

export function neutralDescription(value: string) {
  const cleaned = removeBrands(value).replace(/[ \t]+/g, " ").replace(/\s+([،,.;])/g, "$1")
    .replace(/^[،,.\s]+|[،,.\s]+$/g, "").trim();
  return cleaned ? `${cleaned}${cleaned.endsWith("أو ما يعادله") ? "" : " أو ما يعادله"}` : "";
}

export function duplicateRows(items: QuantityItem[]) {
  const groups = new Map<string, QuantityItem[]>();
  for (const row of items) {
    if (!row.item.trim()) continue;
    const key = JSON.stringify([row.item, row.specifications, row.unit, row.mandatoryCode ?? ""]
      .map((value) => value.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase()));
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  return Array.from(groups.values()).filter((group) => group.length > 1);
}

export function locationNeedsReview(location: string) {
  return !location.trim() || /^(?:الرياض|جدة|الدمام|مكة(?: المكرمة)?|المدينة(?: المنورة)?|الخبر|أبها|تبوك)[.،\s]*$/.test(location.trim());
}
