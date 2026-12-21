export type UploadedBoqItem = {
  no: number;
  category: string;
  description: string;
  unit: string;
  qty: number;
  listed: boolean;
  code: string;
  officialName: string;
  selected: boolean;
};

export type UploadedBookletAnalysis = {
  sourceName: string;
  sourceType: "docx" | "pdf";
  extractionMode: "ai" | "sample" | "rules";
  name: string;
  entity: string;
  durationMonths: number;
  location: string;
  contractType: "" | "توريد" | "خدمات" | "أعمال";
  estimatedValue: number;
  foreignContractorExpected: boolean | null;
  items: UploadedBoqItem[];
};

export type ProcurementCheck = {
  id: string;
  tone: "danger" | "warning" | "success";
  title: string;
  detail: string;
  itemNos?: number[];
};

export type UploadMechanism = {
  id: string;
  label: string;
  status: "applies" | "not-applies" | "decision";
  reason: string;
  reference: string;
  annexes: string[];
};
