import { AssistantAnswer, ProjectDraft } from "@/features/new-booklet/booklet-draft";
import { CostResult } from "@/features/new-booklet/cost-data";
import { QuantityItem } from "@/features/new-booklet/quantity-data";
import { ScopeResult } from "@/features/new-booklet/scope-data";
import { LocalContentDecision } from "./local-content-rules";

export const SAVED_BOOKLETS_KEY = "wesaq:saved-booklets";
export type SavedBookletStage = "pmo" | "assignment" | "procurement" | "authority" | "returned" | "approved";

export type WorkflowCheck = {
  label: string;
  detail: string;
  status: "passed" | "warning" | "missing";
};

export type WorkflowOpportunity = {
  name: string;
  count: number;
  reason: string;
};

export type WorkflowAnalysis = {
  mode: "ai" | "rules";
  generatedAt: string;
  durationMs: number;
  summary: string;
  targetRate: number;
  targetRateBasis: string;
  confidence: "high" | "medium" | "low";
  completenessScore: number;
  matchScore: number;
  detectedIssueCount: number;
  autoCorrectionCount: number;
  checks: WorkflowCheck[];
  risks: string[];
  recommendations: string[];
  opportunities: WorkflowOpportunity[];
  note?: string;
};

export type WorkflowHistoryEntry = {
  stage: SavedBookletStage;
  enteredAt: string;
};

export type SavedBooklet = {
  id: string; createdAt: string; updatedAt: string; stage: SavedBookletStage;
  project: ProjectDraft; answers: AssistantAnswer[]; quantities: QuantityItem[]; scope: ScopeResult; cost: CostResult;
  total: number; reviewNote: string; assignedTo?: string;
  workflowAnalysis?: WorkflowAnalysis;
  acceptedTargetRate?: number;
  approvedAt?: string;
  returnCount?: number;
  returnComment?: { from: string; text: string };
  history?: WorkflowHistoryEntry[];
  localContentDecision?: LocalContentDecision;
  approvalStep?: number;
};

export function loadSavedBooklets(): SavedBooklet[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(SAVED_BOOKLETS_KEY) || "[]") as SavedBooklet[]; } catch { return []; }
}
export function loadSavedBooklet(id: string) { return loadSavedBooklets().find((row) => row.id === id) || null; }
export function saveBooklet(booklet: SavedBooklet) {
  const rows = loadSavedBooklets(); const next = [booklet, ...rows.filter((row) => row.id !== booklet.id)];
  localStorage.setItem(SAVED_BOOKLETS_KEY, JSON.stringify(next));
}
export function createBooklet(input: Omit<SavedBooklet, "id" | "createdAt" | "updatedAt" | "stage">) {
  const rows = loadSavedBooklets(); const year = new Date().getFullYear();
  const sequence = rows.reduce((max, row) => Math.max(max, Number(row.id.match(/(\d+)$/)?.[1] || 0)), 30) + 1;
  const now = new Date().toISOString(); const booklet: SavedBooklet = { ...input, id: `SIM-${year}-${String(sequence).padStart(3, "0")}`, createdAt: now, updatedAt: now, stage: "pmo", history: [{ stage: "pmo", enteredAt: now }], returnCount: 0 };
  saveBooklet(booklet); return booklet;
}
export function updateBooklet(id: string, patch: Partial<SavedBooklet>) {
  const current = loadSavedBooklet(id); if (!current) return null;
  const now = new Date().toISOString();
  const stageChanged = Boolean(patch.stage && patch.stage !== current.stage);
  const next: SavedBooklet = {
    ...current,
    ...patch,
    updatedAt: now,
    history: stageChanged ? [...(current.history || [{ stage: current.stage, enteredAt: current.createdAt }]), { stage: patch.stage as SavedBookletStage, enteredAt: now }] : current.history,
    returnCount: patch.stage === "returned" && current.stage !== "returned" ? (current.returnCount || 0) + 1 : current.returnCount,
  };
  saveBooklet(next); return next;
}
