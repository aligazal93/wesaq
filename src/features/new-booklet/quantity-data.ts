export type QuantityStatus = "suggested" | "confirmed" | "needs-review";

export type QuantityItem = {
  id: string;
  item: string;
  quantity: string;
  unit: string;
  specifications: string;
  source: string;
  status: QuantityStatus;
};

export type QuantityGenerationResult = {
  items: QuantityItem[];
  mode: "ai" | "rules";
  note?: string;
};
