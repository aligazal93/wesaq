export const BOOKLET_DRAFT_KEY = "wesaq:new-booklet";

export type ContractType = "توريد" | "خدمات" | "أعمال";

export type ProjectDraft = {
  projectName: string; department: string; estimatedBudget: string; duration: string;
  contractType: ContractType; expectedStartDate: string; location: string;
  needDescription: string; organizationName: string; isDivisible: "" | "نعم" | "لا";
  etimadNumber: string; sector: string; specialistNotes: string;
};

export const emptyProjectDraft: ProjectDraft = {
  projectName: "", department: "", estimatedBudget: "", duration: "", contractType: "توريد",
  expectedStartDate: "", location: "", needDescription: "", organizationName: "",
  isDivisible: "", etimadNumber: "", sector: "", specialistNotes: "",
};

export function loadProjectDraft(): ProjectDraft {
  if (typeof window === "undefined") return emptyProjectDraft;
  const saved = window.localStorage.getItem(BOOKLET_DRAFT_KEY);
  if (!saved) return emptyProjectDraft;
  try { return { ...emptyProjectDraft, ...(JSON.parse(saved) as Partial<ProjectDraft>) }; }
  catch { return emptyProjectDraft; }
}

export function saveProjectDraft(draft: ProjectDraft) {
  window.localStorage.setItem(BOOKLET_DRAFT_KEY, JSON.stringify(draft));
}

export function clearProjectDraft() {
  window.localStorage.removeItem(BOOKLET_DRAFT_KEY);
}
