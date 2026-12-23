export const BOOKLET_DRAFT_KEY = "wesaq:new-booklet";
export const BOOKLET_ANSWERS_KEY = "wesaq:new-booklet-answers";

export type ContractType = "توريد" | "خدمات" | "أعمال";
export type AssistantAnswer = { question: string; value: string };

export type ProjectDraft = {
  projectName: string; department: string; estimatedBudget: string; duration: string;
  contractType: ContractType; expectedStartDate: string; location: string;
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
  window.localStorage.removeItem("wesaq:new-booklet-quantities");
  window.localStorage.removeItem("wesaq:new-booklet-scope");
  window.localStorage.removeItem("wesaq:new-booklet-cost");
  window.localStorage.removeItem("wesaq:new-booklet-selected-items");
}

export function loadAssistantAnswers(): AssistantAnswer[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(window.localStorage.getItem(BOOKLET_ANSWERS_KEY) || "[]") as AssistantAnswer[]; }
  catch { return []; }
}

export function saveAssistantAnswers(answers: AssistantAnswer[]) {
  window.localStorage.setItem(BOOKLET_ANSWERS_KEY, JSON.stringify(answers));
  window.localStorage.removeItem("wesaq:new-booklet-quantities");
  window.localStorage.removeItem("wesaq:new-booklet-scope");
  window.localStorage.removeItem("wesaq:new-booklet-cost");
}
