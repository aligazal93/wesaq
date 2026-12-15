export type ScopeSection = { id: string; title: string; content: string; status: "ready" | "needs-review" };
export type ScopeResult = { sections: ScopeSection[]; checks: string[]; warnings: string[]; mode: "ai" | "rules"; note?: string };
