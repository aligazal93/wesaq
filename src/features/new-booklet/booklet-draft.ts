export const BOOKLET_DRAFT_KEY = "wesaq:new-booklet";
export const BOOKLET_ANSWERS_KEY = "wesaq:new-booklet-answers";
export const IMPORTED_BOOKLET_KEY = "wesaq:new-booklet-import";
export const QUANTITIES_KEY = "wesaq:new-booklet-quantities";
export const SCOPE_KEY = "wesaq:new-booklet-scope";
export const COST_KEY = "wesaq:new-booklet-cost";
export const CLAUSES_KEY = "wesaq:new-booklet-library-clauses";
export const SELECTED_ITEMS_KEY = "wesaq:new-booklet-selected-items";

export type ContractType = "توريد" | "خدمات" | "أعمال";
export type AssistantAnswer = { question: string; value: string };

export type ProjectDraft = {
  projectName: string; department: string; estimatedBudget: string; duration: string;
  contractType: ContractType | ""; expectedStartDate: string; location: string;
  needDescription: string; isDivisible: "" | "نعم" | "لا";
  etimadNumber: string; sector: string; specialistNotes: string;
  epmosProjectId: string; epmosProgram: string; epmosPortfolio: string; epmosClassification: string;
};

export const emptyProjectDraft: ProjectDraft = {
  projectName: "", department: "", estimatedBudget: "", duration: "", contractType: "توريد",
  expectedStartDate: "", location: "", needDescription: "",
  isDivisible: "", etimadNumber: "", sector: "", specialistNotes: "",
  epmosProjectId: "", epmosProgram: "", epmosPortfolio: "", epmosClassification: "",
};

export function loadProjectDraft(): ProjectDraft {
  if (typeof window === "undefined") return emptyProjectDraft;
  const saved = window.localStorage.getItem(BOOKLET_DRAFT_KEY);
  if (!saved) return emptyProjectDraft;
  try {
    const parsed = JSON.parse(saved) as Record<string, unknown>;
    const supported = Object.fromEntries(Object.entries(parsed).filter(([key]) => key in emptyProjectDraft)) as Partial<ProjectDraft>;
    return { ...emptyProjectDraft, ...supported };
  }
  catch { return emptyProjectDraft; }
}

export function saveProjectDraft(draft: ProjectDraft) {
  window.localStorage.setItem(BOOKLET_DRAFT_KEY, JSON.stringify(draft));
}

export function clearProjectDraft() {
  window.localStorage.removeItem(BOOKLET_DRAFT_KEY);
  window.localStorage.removeItem(BOOKLET_ANSWERS_KEY);
  window.localStorage.removeItem(SELECTED_ITEMS_KEY);
  if (isImportedBooklet()) window.localStorage.removeItem(CLAUSES_KEY);
  window.localStorage.removeItem(IMPORTED_BOOKLET_KEY);
  invalidateGeneratedDraft();
}

export function isImportedBooklet() {
  return typeof window !== "undefined" && localStorage.getItem(IMPORTED_BOOKLET_KEY) !== null;
}

export function invalidateGeneratedDraft() {
  if (isImportedBooklet()) return;
  for (const key of [QUANTITIES_KEY, SCOPE_KEY, COST_KEY]) localStorage.removeItem(key);
}

export function loadAssistantAnswers(): AssistantAnswer[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(window.localStorage.getItem(BOOKLET_ANSWERS_KEY) || "[]") as AssistantAnswer[]; }
  catch { return []; }
}

export function saveAssistantAnswers(answers: AssistantAnswer[]) {
  window.localStorage.setItem(BOOKLET_ANSWERS_KEY, JSON.stringify(answers));
  invalidateGeneratedDraft();
}
