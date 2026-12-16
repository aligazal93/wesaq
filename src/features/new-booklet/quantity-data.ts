export type QuantityStatus = "suggested" | "confirmed" | "needs-review";

export type QuantityItem = {
  id: string;
  item: string;
  quantity: string;
  unit: string;
  specifications: string;
  source: string;
  status: QuantityStatus;
  mandatoryStatus: "listed" | "not-listed" | "needs-review";
  mandatoryCode?: string;
  officialName?: string;
  sector?: string;
  matchScore?: number;
  matchReason?: string;
};

export type QuantityGenerationResult = {
  items: QuantityItem[];
  mode: "ai" | "rules";
  note?: string;
};
