export type CostItem = { id: string; item: string; quantity: number; unit: string; unitPrice: number; confidence: "high" | "medium" | "low"; basis: string };
export type CostResult = { items: CostItem[]; mode: "ai" | "manual"; note?: string };
