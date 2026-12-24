import {
  BOOKLET_ANSWERS_KEY, BOOKLET_DRAFT_KEY, CLAUSES_KEY, COST_KEY, emptyProjectDraft,
  IMPORTED_BOOKLET_KEY, QUANTITIES_KEY, SCOPE_KEY, SELECTED_ITEMS_KEY,
} from "./booklet-draft";
import type { CostItem, CostResult } from "./cost-data";
import { PREVIOUS_BOOKLET_PRICE, readNonnegativeNumber, type OldBookletImport } from "./old-booklet-data";
import type { QuantityItem } from "./quantity-data";
import type { ScopeResult } from "./scope-data";

export type QuantityChange = {
  label: string;
  itemId: string;
  before: { row: QuantityItem; position: number; cost?: CostItem }[];
};

export type ImportDetails = {
  fileName: string;
  previousLocation: string;
  originalBudget: string;
  changes: QuantityChange[];
};

export function loadImportDetails(): ImportDetails | null {
  try { return JSON.parse(localStorage.getItem(IMPORTED_BOOKLET_KEY) || "null") as ImportDetails | null; }
  catch { return null; }
}

export function hasCurrentDraft() {
  return [BOOKLET_DRAFT_KEY, BOOKLET_ANSWERS_KEY, IMPORTED_BOOKLET_KEY, QUANTITIES_KEY, SCOPE_KEY, COST_KEY, SELECTED_ITEMS_KEY]
    .some((key) => localStorage.getItem(key) !== null);
}

export function saveImportedDraft(result: OldBookletImport) {
  const scope: ScopeResult = { sections: result.scope, checks: [], warnings: [], mode: "rules" };
  const details: ImportDetails = {
    fileName: result.fileName,
    previousLocation: result.previousLocation,
    originalBudget: result.project.estimatedBudget,
    changes: [],
  };
  const cost: CostResult = {
    mode: "manual",
    items: result.quantities.map((row) => costForQuantity(row, result.prices[row.id])),
  };
  const data: [string, unknown][] = [
    [BOOKLET_DRAFT_KEY, { ...emptyProjectDraft, ...result.project, location: result.previousLocation, etimadNumber: "" }],
    [BOOKLET_ANSWERS_KEY, []],
    [SELECTED_ITEMS_KEY, []],
    [QUANTITIES_KEY, result.quantities],
    [SCOPE_KEY, scope],
    [CLAUSES_KEY, []],
    [COST_KEY, cost],
    [IMPORTED_BOOKLET_KEY, details],
  ];
  persistImportParts(data);
}

function persistImportParts(data: [string, unknown][]) {
  const original = data.map(([key]) => [key, localStorage.getItem(key)] as const);
  try {
    for (const [key, value] of data) localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    for (const [key] of original) localStorage.removeItem(key);
    for (const [key, value] of original) if (value !== null) localStorage.setItem(key, value);
    throw error;
  }
}

function costForQuantity(row: QuantityItem, price?: number): CostItem {
  return {
    id: row.id, item: row.item, quantity: readNonnegativeNumber(row.quantity) ?? 0, unit: row.unit,
    unitPrice: price ?? 0, confidence: "low",
    basis: price === undefined ? "أدخل سعر الوحدة" : PREVIOUS_BOOKLET_PRICE,
    ...(price === undefined ? {} : { importedPrice: true }),
  };
}

export function loadImportedCost(): CostResult {
  return JSON.parse(localStorage.getItem(COST_KEY) || '{"items":[],"mode":"manual"}') as CostResult;
}

export function persistImportedQuantities(next: QuantityItem[], cost: CostResult, details: ImportDetails) {
  const byId = new Map(cost.items.map((row) => [row.id, row]));
  const items = next.map((row) => {
    const previous = byId.get(row.id);
    const current = costForQuantity(row);
    return previous ? {
      ...previous, item: current.item, quantity: current.quantity, unit: current.unit,
    } : current;
  });
  persistImportParts([[QUANTITIES_KEY, next], [COST_KEY, { ...cost, items }], [IMPORTED_BOOKLET_KEY, details]]);
}
