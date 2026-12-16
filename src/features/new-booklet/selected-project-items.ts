export const SELECTED_PROJECT_ITEMS_KEY = "wesaq:new-booklet-selected-items";

export type MandatoryStatus = "listed" | "not-listed" | "needs-review";

export type SelectedProjectItem = {
  id: string;
  enteredName: string;
  officialName: string;
  mandatoryCode: string;
  sector: string;
  quantity: string;
  unit: string;
  matchScore: number;
  matchReason: string;
  mandatoryStatus: MandatoryStatus;
};

export function loadSelectedProjectItems(): SelectedProjectItem[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(window.localStorage.getItem(SELECTED_PROJECT_ITEMS_KEY) || "[]") as SelectedProjectItem[]; }
  catch { return []; }
}

export function saveSelectedProjectItems(items: SelectedProjectItem[]) {
  window.localStorage.setItem(SELECTED_PROJECT_ITEMS_KEY, JSON.stringify(items));
  window.localStorage.removeItem("wesaq:new-booklet-quantities");
  window.localStorage.removeItem("wesaq:new-booklet-scope");
  window.localStorage.removeItem("wesaq:new-booklet-cost");
}
