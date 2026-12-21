export const UPLOADED_RECORDS_KEY = "wesaq:uploaded-booklet-records";
const DATABASE_NAME = "wesaq-documents";
const STORE_NAME = "final-files";

export type UploadedBookletRecord = {
  id: string;
  projectName: string;
  sourceName: string;
  outputName: string;
  outputType: "pdf" | "docx";
  contractType: string;
  estimatedValue: number;
  itemCount: number;
  mandatoryCount: number;
  mechanismLabels: string[];
  annexNames: string[];
  recipient: string;
  subject: string;
  assignedEmployee: string;
  status: "sent-simulation";
  sentAt: string;
};

export function loadUploadedRecords(): UploadedBookletRecord[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(UPLOADED_RECORDS_KEY) || "[]") as UploadedBookletRecord[]; } catch { return []; }
}

export function saveUploadedRecord(record: UploadedBookletRecord) {
  const current = loadUploadedRecords();
  localStorage.setItem(UPLOADED_RECORDS_KEY, JSON.stringify([record, ...current.filter((item) => item.id !== record.id)]));
}

function openDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1);
    request.onupgradeneeded = () => { if (!request.result.objectStoreNames.contains(STORE_NAME)) request.result.createObjectStore(STORE_NAME); };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveFinalFile(id: string, blob: Blob) {
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => { const transaction = database.transaction(STORE_NAME, "readwrite"); transaction.objectStore(STORE_NAME).put(blob, id); transaction.oncomplete = () => resolve(); transaction.onerror = () => reject(transaction.error); });
  database.close();
}

export async function loadFinalFile(id: string) {
  const database = await openDatabase();
  const blob = await new Promise<Blob | null>((resolve, reject) => { const request = database.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).get(id); request.onsuccess = () => resolve(request.result instanceof Blob ? request.result : null); request.onerror = () => reject(request.error); });
  database.close(); return blob;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob); const link = document.createElement("a");
  link.href = url; link.download = filename; link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
