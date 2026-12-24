import { exactMandatoryProduct, mandatoryItemByCode, normalizeArabic } from "@/lib/mandatory-list";
import { readWordTables } from "@/lib/booklet-document";
import { readNonnegativeNumber, type OldBookletImport } from "./old-booklet-data";
import type { ContractType } from "./booklet-draft";
import type { QuantityItem } from "./quantity-data";
import type { ScopeSection } from "./scope-data";

const aliases = [
  [/^(?:الكراسي|كراسي|كرسي|office chairs?)\b|^(?:كراسي|كرسي|الكراسي)(?:\s|$)/i, "7004"],
  [/^(?:طاولات|طاولة|الطاولات)(?:\s|$)|^conference tables?\b/i, "7010"],
  [/^شاشات?\s+عرض|^display screens?\b/i, "2161"],
  [/^(?:مكيفات?|وحدات تكييف).*سبليت|^split.system air.conditioners?\b/i, "2078"],
] as const;

function tableItems(tables: string[][][]) {
  const quantities: QuantityItem[] = [];
  const prices: Record<string, number> = {};
  for (const table of tables) {
    const headerIndex = table.findIndex((row) => row.some(isItemHeader) && row.some(isQuantityHeader));
    if (headerIndex < 0) continue;
    const headers = table[headerIndex].map(normalizeArabic);
    const find = (pattern: RegExp) => headers.findIndex((title) => pattern.test(title));
    const itemColumn = table[headerIndex].findIndex(isItemHeader);
    const qtyColumn = table[headerIndex].findIndex(isQuantityHeader);
    const specsColumn = find(/^(?:المواصفات(?: الفنيه)?|specifications?)$/);
    const unitColumn = find(/^(?:وحده(?: القياس)?|الوحده|unit(?: of measure)?|uom)$/);
    const codeColumn = find(/^(?:الرمز|الكود|رمز القائمه الالزاميه|mandatory code|code)$/);
    const priceColumn = find(/^(?:سعر الوحده|السعر الافرادي|السعر الفردي|سعر الوحده بالريال|unit price(?: sar)?)$/);

    for (const row of table.slice(headerIndex + 1)) {
      const item = row[itemColumn]?.trim();
      if (!item || isItemHeader(item) || /^(?:الاجمالي|المجموع|total|subtotal|grand total)(?:\s|$)/.test(normalizeArabic(item))) continue;
      const quantity = readNonnegativeNumber(row[qtyColumn] || "");
      const id = crypto.randomUUID();
      const alias = aliases.find(([pattern]) => pattern.test(item));
      const match = mandatoryItemByCode(row[codeColumn]?.trim() || "")
        || exactMandatoryProduct(item)
        || (alias && mandatoryItemByCode(alias[1]));
      quantities.push({
        id, item, quantity: quantity === undefined ? "" : String(quantity),
        unit: row[unitColumn]?.trim() || "",
        specifications: specsColumn === itemColumn ? "" : row[specsColumn]?.trim() || "",
        source: "من الكراسة السابقة", status: "needs-review",
        mandatoryStatus: match ? "listed" : "not-listed",
        ...(match ? { mandatoryCode: match.code, officialName: match.officialName, sector: match.sector } : {}),
      });
      const price = readNonnegativeNumber(row[priceColumn] || "");
      if (price !== undefined) prices[id] = price;
    }
  }
  return { quantities, prices };
}

function isItemHeader(value: string) {
  return /^(?:البند(?: المواصفات)?|اسم البند|وصف البند|وصف الصنف|الوصف(?: المواصفات)?|البند الوصف|الصنف|item(?: description)?|description|specifications)$/.test(normalizeArabic(value));
}

function isQuantityHeader(value: string) {
  return /^(?:الكميه|كميه|quantity|qty)$/.test(normalizeArabic(value));
}

const outlinePrefix = /^[0-9٠-٩۰-۹]+(?:\.[0-9٠-٩۰-۹]+)*\s*(?:[.\-–:)]+\s*|\s+)/;
const scopeHeading = /^(?:(?:القسم\s+(?:السابع|7|٧))\s*[:：\-–]\s*)?نطاق (?:العمل|عمل المشروع)(?:\s+المفصل)?$/;
const followingHeading = /^(?:القسم\s+(?!السابع)|جدول الكميات|الأحكام العامة|الشروط الخاصة|متطلبات المحتوى المحلي|المواصفات الفنية)/;

function scopeSections(lines: string[]): ScopeSection[] {
  const headings = lines.map((line) => line.replace(outlinePrefix, "").trim());
  const index = headings.findLastIndex((title) => scopeHeading.test(title));
  if (index < 0) return [];
  const end = headings.findIndex((title, i) => i > index && followingHeading.test(title));
  const content = lines.slice(index + 1, end < 0 ? undefined : end).join("\n");
  return content ? [{
    id: crypto.randomUUID(), title: headings[index], content, status: "ready",
  }] : [];
}

function fieldValue(lines: string[], label: string) {
  const inline = new RegExp(`^(?:${label})\\s*[:：]\\s*(.+)$`, "i");
  const standalone = new RegExp(`^(?:${label})\\s*[:：]?$`, "i");
  return lines.find((line) => inline.test(line))?.match(inline)?.[1]?.trim()
    || lines.find((_, index) => index > 0 && standalone.test(lines[index - 1]) && !/[:：]/.test(lines[index])) || "";
}

function contractType(value: string): ContractType | "" {
  if (/^(?:توريد|supply)(?:\s|$)/i.test(value)) return "توريد";
  if (/^(?:خدمات|تشغيل|صيانة|services?)(?:\s|$)/i.test(value)) return "خدمات";
  if (/^(?:أعمال|اعمال|إنشاء|انشاء|works|construction)(?:\s|$)/i.test(value)) return "أعمال";
  return "";
}

export function extractOldBooklet(fileName: string, document: { text: string; html: string; tables: string[][][] }): OldBookletImport {
  const lines = document.text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const read = (label: string) => fieldValue(lines, label);
  const tables = document.html ? readWordTables(document.html) : document.tables;
  const scope = scopeSections(lines);
  const projectName = read("اسم المنافسة|اسم المشروع|عنوان المنافسة|competition name|project name");
  const budget = readNonnegativeNumber(read("الميزانية التقديرية(?: بالريال)?|القيمة التقديرية(?: شاملة الضريبة)?|estimated budget|estimated value"));
  const explicitType = read("نوع العقد|نوع المنافسة|contract type");
  const previousLocation = read("مكان تنفيذ الأعمال|مكان التنفيذ|موقع التنفيذ|project location")
    || fieldValue(lines.map((line) => line.replace(outlinePrefix, "")), "مكان تنفيذ الأعمال|مكان التنفيذ|موقع التنفيذ");
  return {
    fileName, scope, previousLocation,
    project: {
      projectName,
      department: read("الإدارة الطالبة|الادارة الطالبة|الإدارة|department"),
      sector: read("قطاع المشروع|القطاع|sector"),
      duration: read("مدة العقد|مدة التنفيذ|مدة المشروع|contract duration|duration"),
      contractType: contractType(explicitType || projectName),
      needDescription: read("وصف مختصر للاحتياج|وصف الاحتياج|الاحتياج|تعريف عن المنافسة|project need|need description")
        || fieldValue(lines.map((line) => line.replace(outlinePrefix, "")), "تعريف عن المنافسة"),
      estimatedBudget: budget === undefined ? "" : String(budget),
    },
    ...tableItems(tables),
  };
}
