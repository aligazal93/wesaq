import { exactMandatoryProduct, mandatoryItemByCode, normalizeArabic } from "@/lib/mandatory-list";
import { plainBookletCell, readWordTables } from "@/lib/booklet-document";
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

const outlinePrefix = /^[0-9٠-٩۰-۹]+(?:[.\u066B][0-9٠-٩۰-۹]+)*\s*(?:[.\-–—:)]+\s*|\s+)/;
const numberedHeading = /^[0-9٠-٩۰-۹]+(?:\.[0-9٠-٩۰-۹]+)*\s*[-–—:)]\s+/;
const sectionHeading = /^(?:القسم\s+(?:[0-9٠-٩۰-۹]+|الأول|الثاني|الثالث|الرابع|الخامس|السادس|السابع|الثامن|التاسع|العاشر|الحادي عشر|الثاني عشر)|section\s+\d+)(?:$|\s|[:：.\-–—])/i;
const seventhSection = /^(?:القسم\s+(?:السابع|[7٧۷])|section\s+7)\s*[:：.\-–—]?\s*(?:نطاق العمل(?: المفصل)?|detailed scope of work|scope of work)?$/i;
const standaloneScope = /^(?:نطاق (?:العمل|عمل المشروع)(?: المفصل)?|scope of work(?: for the project)?)$/i;
const locationHeading = /^(?:(?:مكان|موقع) تنفيذ\s*(?:الأعمال(?:\s*و\s*الخدمات)?|الخدمات)|مكان التنفيذ|موقع التنفيذ|project location|place of performance)(?:\s*[:：]|$)/i;
const goalsHeading = /^(?:أهداف المشروع|أهداف المنافسة|project objectives)(?:$|\s*[:：])/i;
const scopeSubheading = /^(?:نطاق عمل المشروع|برنامج العمل|جدول الكميات(?: والأسعار)?|وصف المشروع|المخرجات المطلوبة|مكان تنفيذ الأعمال|موقع التنفيذ)(?:$|\s*[:：])/;
const outsideScope = /^(?:الملحقات|الملاحق|قائمة الوثائق المالية|خطاب تقديم العطاء|الشروط الخاصة|الأحكام العامة|متطلبات المحتوى المحلي|المواصفات الفنية|appendices|annexes)$/i;

type BookletBlock = { text: string; kind: "heading" | "paragraph" | "table" | "quantities" };

function bookletBlocks(text: string, html: string): BookletBlock[] {
  if (!html) return text.split(/\r?\n/).map((line) => line.trim())
    .filter((line) => line && !/^\s*--\s*\d+\s+of\s+\d+\s*--\s*$/.test(line))
    .map((line) => ({ text: line, kind: "paragraph" }));

  return Array.from(html.matchAll(/<table\b[^>]*>[\s\S]*?<\/table>|<(h[1-6]|p|li)\b[^>]*>([\s\S]*?)<\/\1>/gi), ([block, tag, content]): BookletBlock => {
    if (tag) return { text: plainBookletCell(content), kind: tag.toLowerCase().startsWith("h") ? "heading" : "paragraph" };
    const rows = readWordTables(block)[0] || [];
    const quantities = rows.some((row) => row.some(isItemHeader) && row.some(isQuantityHeader));
    return { text: rows.map((row) => row.filter(Boolean).join(" — ")).join("\n"), kind: quantities ? "quantities" : "table" };
  }).filter((block) => block.text);
}

function headingText(block: BookletBlock) {
  return block.text.replace(/[\u200e\u200f\u061c]/g, "").replace(/\.{2,}\s*[0-9٠-٩۰-۹]+\s*$/, "")
    .replace(outlinePrefix, "").trim();
}

function withoutTableOfContents(blocks: BookletBlock[]) {
  const contents = blocks.findIndex((block) => /^(?:الفهرس|فهرس المحتويات|جدول المحتويات|المحتويات|table of contents)[:：]?$/i.test(headingText(block)));
  if (contents < 0) return blocks;
  const sections = new Set<string>();
  for (let index = contents + 1; index < blocks.length; index += 1) {
    const block = blocks[index];
    const title = headingText(block);
    if (!sectionHeading.test(title)) continue;
    if (block.kind === "heading" || sections.has(title)) return [...blocks.slice(0, contents), ...blocks.slice(index)];
    sections.add(title);
  }
  return blocks;
}

function startsSubsection(block: BookletBlock) {
  const title = headingText(block);
  return block.kind === "heading" || numberedHeading.test(block.text) || sectionHeading.test(title)
    || scopeSubheading.test(title) || outsideScope.test(title)
    || /^(?:قيمة وثائق المنافسة|المواعيد المتعلقة بالمنافسة)$/.test(title);
}

function findScopeBody(blocks: BookletBlock[]) {
  const candidates = blocks.filter((block) => seventhSection.test(headingText(block)));
  const directScope = !candidates.length;
  // Generic scope headings also occur in appendices. Consider them only before the appendices begin.
  const appendixStart = blocks.findLastIndex((block) => /^(?:القسم\s+.+?\s*[:：]\s*)?(?:الملحقات|الملاحق|appendices|annexes)$/i.test(headingText(block)));
  const headings = directScope
    ? blocks.slice(0, appendixStart < 0 ? undefined : appendixStart).filter((block) => standaloneScope.test(headingText(block)))
    : candidates;
  const ordered = [...headings.filter((block) => block.kind !== "heading"), ...headings.filter((block) => block.kind === "heading")];
  for (const heading of ordered.reverse()) {
    const start = blocks.indexOf(heading) + 1;
    const end = blocks.findIndex((block, index) => index >= start && (
      sectionHeading.test(headingText(block)) || outsideScope.test(headingText(block))
      || (directScope && /^جدول الكميات/.test(headingText(block)))
    ));
    const body = blocks.slice(start, end < 0 ? undefined : end);
    const hasContent = body.some((block) => block.kind === "table" || (
      block.kind === "paragraph" && !startsSubsection(block) && !goalsHeading.test(headingText(block))
    ));
    if (hasContent) return body;
  }
  return [];
}

function scopeSections(body: BookletBlock[]): ScopeSection[] {
  const content = body.filter((block) => block.kind !== "quantities").map((block) => block.text).join("\n");
  return content ? [{ id: crypto.randomUUID(), title: "نطاق العمل المفصل", content, status: "ready" }] : [];
}

function headingContent(blocks: BookletBlock[], label: RegExp, stopAt?: (block: BookletBlock) => boolean) {
  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index];
    const heading = headingText(block);
    if (block.kind === "table" || block.kind === "quantities" || /\.{2,}\s*[0-9٠-٩۰-۹]+\s*$/.test(block.text) || !label.test(heading)) continue;
    const inline = heading.replace(label, "").trim();
    if (inline) return inline;
    const values: string[] = [];
    for (const next of blocks.slice(index + 1)) {
      if (startsSubsection(next) || stopAt?.(next) || next.kind === "quantities" || next.kind === "table") break;
      values.push(next.text);
    }
    if (values.length) return values.join("\n");
  }
  return "";
}

function findExecutionLocation(blocks: BookletBlock[], scopeBody = findScopeBody(blocks)) {
  const read = (body: BookletBlock[]) => headingContent(body, locationHeading, (block) =>
    locationHeading.test(headingText(block)) || /^التدريب ونقل المعرفة$/.test(headingText(block))
    || /^\[\s*في\s*هذه\s*الفقرة/.test(block.text),
  );
  return read(scopeBody) || read(blocks);
}

export function extractExecutionLocation(document: { text: string; html: string }) {
  return findExecutionLocation(withoutTableOfContents(bookletBlocks(document.text, document.html)));
}

function projectObjectives(body: BookletBlock[]) {
  const start = body.findIndex((block) => goalsHeading.test(headingText(block)));
  if (start < 0) return "";
  const intro = headingText(body[start]).replace(goalsHeading, "").trim();
  const lines = intro ? [intro] : [];
  for (const block of body.slice(start + 1)) {
    if (scopeSubheading.test(headingText(block)) || outsideScope.test(headingText(block)) || block.kind === "table" || block.kind === "quantities") break;
    lines.push(block.text);
  }
  const descriptionLabel = /^(?:وصف الهدف|objective description)\s*[:：]\s*/i;
  const descriptions = lines.flatMap((line, index) => {
    if (!descriptionLabel.test(line)) return [];
    const description = line.replace(descriptionLabel, "").trim();
    if (description) return [description];
    const next = lines[index + 1];
    return next && !/^(?:الهدف|وصف الهدف|objective)\s*[:：]/i.test(next) ? [next] : [];
  });
  const values = descriptions.length ? descriptions
    : lines.map((line) => line.replace(/^(?:الهدف|objective)\s*[:：]\s*/i, "").trim()).filter(Boolean);
  return values.join(" ");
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
  const blocks = withoutTableOfContents(bookletBlocks(document.text, document.html));
  const scopeBody = findScopeBody(blocks);
  const scope = scopeSections(scopeBody);
  const projectName = read("اسم المنافسة|اسم المشروع|عنوان المنافسة|competition name|project name");
  const budget = readNonnegativeNumber(read("الميزانية التقديرية(?: بالريال)?|القيمة التقديرية(?: شاملة الضريبة)?|estimated budget|estimated value"));
  const explicitType = read("نوع العقد|نوع المنافسة|contract type");
  const previousLocation = findExecutionLocation(blocks, scopeBody);
  return {
    fileName, scope, previousLocation,
    project: {
      projectName,
      department: read("الإدارة الطالبة|الادارة الطالبة|الإدارة|department"),
      sector: read("قطاع المشروع|القطاع|sector"),
      duration: read("مدة العقد|مدة التنفيذ|مدة المشروع|contract duration|duration"),
      contractType: contractType(explicitType || projectName),
      needDescription: projectObjectives(scopeBody)
        || headingContent(blocks, /^(?:وصف مختصر للاحتياج|وصف الاحتياج|الاحتياج|project need|need description)(?:$|\s*[:：])/i)
        || headingContent(blocks, /^(?:تعريف عن المنافسة)(?:$|\s*[:：])/),
      estimatedBudget: budget === undefined ? "" : String(budget),
    },
    ...tableItems(tables),
  };
}
