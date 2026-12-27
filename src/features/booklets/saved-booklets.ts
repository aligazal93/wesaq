import { AssistantAnswer, ProjectDraft } from "@/features/new-booklet/booklet-draft";
import { CostResult } from "@/features/new-booklet/cost-data";
import { QuantityItem } from "@/features/new-booklet/quantity-data";
import { ScopeResult } from "@/features/new-booklet/scope-data";
import { LocalContentDecision } from "./local-content-rules";

export const SAVED_BOOKLETS_KEY = "wesaq:saved-booklets";
export type SavedBookletStage = "project" | "pmo" | "assignment" | "procurement" | "authority" | "returned" | "approved";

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

// A built-in record keeps the demo usable on a fresh browser or another device.
// A locally updated copy with the same id takes precedence so the workflow can
// still be tested from end to end.
export const TEST_BOOKLET: SavedBooklet = {
  id: "TEST-BOOKLET-001",
  createdAt: "2026-01-01T08:00:00.000Z",
  updatedAt: "2026-01-01T08:00:00.000Z",
  stage: "project",
  project: {
    projectName: "كراسة اختبار النظام",
    department: "إدارة المشتريات",
    estimatedBudget: "1250000",
    duration: "12 شهرًا",
    contractType: "توريد",
    expectedStartDate: "2026-01-15",
    location: "الرياض",
    needDescription: "توريد وتركيب أجهزة حاسب وملحقاتها لاختبار دورة إعداد ومراجعة الكراسة.",
    isDivisible: "نعم",
    etimadNumber: "TEST-001",
    sector: "تقنية المعلومات",
    specialistNotes: "بيانات اختبار ثابتة مضمّنة في النظام.",
    epmosProjectId: "EPMOS-TEST-001",
    epmosProgram: "التحول الرقمي",
    epmosPortfolio: "المشاريع التقنية",
    epmosClassification: "تشغيلي",
  },
  answers: [
    { question: "ما الهدف من المشروع؟", value: "تجهيز بيئة العمل بالأجهزة التقنية اللازمة." },
    { question: "أين سيتم التنفيذ؟", value: "المقر الرئيسي في الرياض." },
  ],
  quantities: [
    { id: "test-item-1", item: "حاسب محمول", quantity: "20", unit: "جهاز", specifications: "ذاكرة 16GB وسعة تخزين SSD 512GB أو ما يعادلها", source: "بيانات الاختبار", status: "confirmed", mandatoryStatus: "not-listed" },
    { id: "test-item-2", item: "شاشة مكتبية", quantity: "20", unit: "شاشة", specifications: "مقاس 27 بوصة ودقة QHD أو ما يعادلها", source: "بيانات الاختبار", status: "confirmed", mandatoryStatus: "not-listed" },
  ],
  scope: {
    sections: [
      { id: "test-scope-1", title: "نطاق العمل", content: "توريد الأجهزة ونقلها وتركيبها واختبارها في موقع الجهة.", status: "ready" },
      { id: "test-scope-2", title: "التسليم والضمان", content: "التسليم خلال 30 يومًا مع ضمان لمدة ثلاث سنوات.", status: "ready" },
    ],
    checks: ["بيانات المشروع مكتملة", "جدول الكميات متوفر"],
    warnings: [],
    mode: "rules",
    note: "نطاق تجريبي ثابت لاختبار مسار الكراسة.",
  },
  cost: {
    items: [
      { id: "test-item-1", item: "حاسب محمول", quantity: 20, unit: "جهاز", unitPrice: 50000, confidence: "medium", basis: "سعر اختباري" },
      { id: "test-item-2", item: "شاشة مكتبية", quantity: 20, unit: "شاشة", unitPrice: 12500, confidence: "medium", basis: "سعر اختباري" },
    ],
    mode: "manual",
    note: "أسعار افتراضية لأغراض الاختبار فقط.",
  },
  total: 1250000,
  reviewNote: "كراسة ثابتة لاختبار جميع مراحل النظام.",
  history: [{ stage: "project", enteredAt: "2026-01-01T08:00:00.000Z" }],
  returnCount: 0,
};

export function loadSavedBooklets(): SavedBooklet[] {
  if (typeof window === "undefined") return [];
  try {
    const saved = JSON.parse(localStorage.getItem(SAVED_BOOKLETS_KEY) || "[]") as SavedBooklet[];
    return saved.some((row) => row.id === TEST_BOOKLET.id) ? saved.map((row) => row.id === TEST_BOOKLET.id && row.stage === "pmo" && row.updatedAt === TEST_BOOKLET.updatedAt ? TEST_BOOKLET : row) : [TEST_BOOKLET, ...saved];
  } catch { return [TEST_BOOKLET]; }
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
