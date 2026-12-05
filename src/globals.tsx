import { createClient } from '@supabase/supabase-js'

export const SUPABASE_URL = "https://scclxzppjhmznnyvfsdv.supabase.co";
export const SUPABASE_ANON_KEY = "sb_publishable_GVkXjWkNi-yZTN-FSzytXQ_9tXTcoyn";
export const DB_CLIENT = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export const DB_TABLE_USER_PROFILE = "profiles";

export const NUM_EXERCISES_PER_LESSON = 10;

export const BLANK_STR = "______";


//////////////////////////////////////////////////
// TYPES
//////////////////////////////////////////////////

export type Page = "Exercise" | "Data" | "About" | "Settings";

export type ItemType = "word" | "phrase" | "sentence";
export type ThemeType = "light" | "dark" | "auto";

export const ExerciseResult = {
  CORRECT: "correct",
  FAILED: "failed",
  SKIPPED: "skipped"
} as const;
// Create a type from the object values
export type ExerciseResult = typeof ExerciseResult[keyof typeof ExerciseResult];
export const ExerciseResultID = {
  [ExerciseResult.CORRECT]: "correct",
  [ExerciseResult.FAILED]: "failed",
  [ExerciseResult.SKIPPED]: "skipped"
};

export interface RawItem {
  id: number;
  en: string;
  tr: string;
  type: ItemType;
}

export class LanguageItemData {
  private raw: RawItem;
  constructor(raw: RawItem) {
    this.raw = raw;
  }
  getId(): number { return this.raw.id; }
  getType(): ItemType { return this.raw.type; }
  getLanguageEN(): string { return this.raw.en; }
  getLanguageTR(): string { return this.raw.tr }
  getTranslation(str: string): string { return str === this.getLanguageEN() ? this.getLanguageTR() : this.getLanguageEN(); }
}



//////////////////////////////////////////////////
// UTIL FUNCTIONS
//////////////////////////////////////////////////

export function normalizeTurkish(s: string): string {
  return s
    .replace(/ğ/g, "g").replace(/Ğ/g, "G")
    .replace(/ü/g, "u").replace(/Ü/g, "U")
    .replace(/ş/g, "s").replace(/Ş/g, "S")
    .replace(/ı/g, "i").replace(/İ/g, "I")
    .replace(/ö/g, "o").replace(/Ö/g, "O")
    .replace(/ç/g, "c").replace(/Ç/g, "C");
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function randomItem(data: LanguageItemData[]): LanguageItemData {
  return data[Math.floor(Math.random() * data.length)];
}

export function randomItemNotSentence(data: LanguageItemData[]): LanguageItemData {
  const items = data.filter((i) => i.getType() !== "sentence");
  return randomItem(items.length > 0 ? items : data);
}

export function randomSentence(data: LanguageItemData[]): LanguageItemData {
  const sentences = data.filter((i) => i.getType() === "sentence");
  return randomItem(sentences.length > 0 ? sentences : data);
}

export function levenshtein(a: string, b: string): number {
  const dp: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[a.length][b.length];
}
