import list from "@/data/mandatory-list.json";

export type MandatoryListItem = {
  c: string;
  s: string;
  n: string;
  e?: string;
  d?: string;
  p?: unknown;
  t?: unknown;
  b?: unknown;
};

export type MandatoryMatch = {
  code: string;
  officialName: string;
  sector: string;
  description: string;
  score: number;
  reason?: string;
};

const items = list.items as MandatoryListItem[];

export const mandatoryListSource = list._source;

export function mandatoryItemByCode(code: string): MandatoryMatch | null {
  const item = items.find((candidate) => candidate.c === code);
  return item ? { code: item.c, officialName: item.n, sector: item.s, description: item.d || "", score: 1, reason: "مطابقة مباشرة بالرمز" } : null;
}

export function exactMandatoryProduct(description: string): MandatoryMatch | null {
  const query = normalizeArabic(description.normalize("NFKC"));
  if (!query) return null;
  const matches = items.filter(({ n, e }) =>
    normalizeArabic(n.normalize("NFKC")) === query || (e && normalizeArabic(e.normalize("NFKC")) === query),
  );
  return matches.length === 1 ? mandatoryItemByCode(matches[0].c) : null;
}

export function normalizeArabic(value: string) {
  return value
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[\u064b-\u065f\u0670]/g, "")
    .replace(/[^\u0600-\u06ffa-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function stem(token: string) {
  let result = token;
  if (result.length > 4 && result.startsWith("ال")) result = result.slice(2);
  if (result.length > 4 && /^(و|ف|ب|ك|ل)/.test(result)) result = result.slice(1);
  if (result.length > 5) result = result.replace(/(يات|ات|ون|ين|ان|يه|ية|ها)$/, "");
  return result;
}

function tokens(value: string) {
  return new Set(normalizeArabic(value).split(" ").filter((token) => token.length > 1).map(stem));
}

function trigrams(value: string) {
  const compact = ` ${normalizeArabic(value).replace(/\s+/g, " ")} `;
  const result = new Set<string>();
  for (let index = 0; index <= compact.length - 3; index += 1) result.add(compact.slice(index, index + 3));
  return result;
}

function dice(a: Set<string>, b: Set<string>) {
  if (!a.size || !b.size) return 0;
  let common = 0;
  a.forEach((value) => { if (b.has(value)) common += 1; });
  return (2 * common) / (a.size + b.size);
}

function tokenScore(a: Set<string>, b: Set<string>) {
  if (!a.size || !b.size) return 0;
  let common = 0;
  a.forEach((value) => { if (b.has(value)) common += 1; });
  return common / Math.max(a.size, Math.min(b.size, a.size + 2));
}

const indexed = items.map((item) => {
  const searchable = [item.n, item.d, item.e, item.c, item.s].filter(Boolean).join(" ");
  return { item, normalizedName: normalizeArabic(item.n), nameTokens: tokens(item.n), tokenSet: tokens(searchable), grams: trigrams(searchable) };
});

export function searchMandatoryList(query: string, limit = 8): MandatoryMatch[] {
  const normalized = normalizeArabic(query);
  if (normalized.length < 2) return [];
  const queryTokens = tokens(normalized);
  const queryGrams = trigrams(normalized);

  return indexed
    .map(({ item, normalizedName, nameTokens, tokenSet, grams }) => {
      const exact = normalizedName === normalized ? 1 : normalizedName.includes(normalized) ? 0.9 : normalized.includes(normalizedName) ? 0.82 : 0;
      const nameSimilarity = tokenScore(queryTokens, nameTokens);
      const tokenSimilarity = tokenScore(queryTokens, tokenSet);
      const characterSimilarity = dice(queryGrams, grams);
      const score = Math.min(1, Math.max(exact, nameSimilarity * 0.7 + tokenSimilarity * 0.2 + characterSimilarity * 0.1));
      return { code: item.c, officialName: item.n, sector: item.s, description: item.d || "", score: Math.round(score * 100) / 100 };
    })
    .filter((match) => match.score >= 0.42)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(1, Math.min(limit, 20)));
}

export function assessMandatoryMatch(matches: MandatoryMatch[]) {
  const best = matches[0]?.score || 0;
  if (best >= 0.85) return "accepted" as const;
  if (best >= 0.55) return "review" as const;
  return "not-listed" as const;
}
