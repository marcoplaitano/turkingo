import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = "https://scclxzppjhmznnyvfsdv.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_GVkXjWkNi-yZTN-FSzytXQ_9tXTcoyn";
export const DB_TABLE_USER_LANGUAGEDATA = "user_language_data";
export const DB_TABLE_USER_PROFILE = "profiles";

export const DB_CLIENT = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export const MAX_STREAK_FREEZES = 3;

export const TODAY_DATE = new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"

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

export async function getUsername(): Promise<string> {
  const { data, error } = await DB_CLIENT
    .from(DB_TABLE_USER_PROFILE)
    .select("username")
    .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id)
    .single();
  if (error)
    throw error;

  return data.username;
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



//////////////////////////////////////////////////
// STREAK FUNCTIONS
//////////////////////////////////////////////////

export interface StreakState {
  streakNum: number;
  freezesNum: number;
  isFrozen: boolean;
}

export async function getStreak(): Promise<number> {
  const { data, error } = await DB_CLIENT
    .from(DB_TABLE_USER_PROFILE)
    .select("streak")
    .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id)
    .single();
  if (error)
    throw error;

  return data.streak;
}

async function setStreak(num: number): Promise<void> {
  const { error } = await DB_CLIENT
    .from("profiles")
    .update({ streak: num })
    .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id);
  if (error)
    throw error;
}

export async function updateStreak(): Promise<number | null> {
  if (await getStreakDate() === TODAY_DATE)
    return null;
  const streakNum = await getStreak() + 1;
  await setStreak(streakNum);
  await setStreakDate(TODAY_DATE);
  await setStreakFrozen(false);
  return streakNum;
}

export async function getStreakDate(): Promise<string | null> {
  const { data, error } = await DB_CLIENT
    .from(DB_TABLE_USER_PROFILE)
    .select("streakLastDate")
    .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id)
    .single();
  if (error)
    throw error;
  return data.streakLastDate;
}

async function setStreakDate(date: string | null): Promise<void> {
  const { error } = await DB_CLIENT
    .from(DB_TABLE_USER_PROFILE)
    .update({ streakLastDate: date })
    .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id);
  if (error)
    throw error;
}

export async function getNumFreezes(): Promise<number> {
  const { data, error } = await DB_CLIENT
    .from(DB_TABLE_USER_PROFILE)
    .select("streakFreezes")
    .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id)
    .single();
  if (error)
    throw error;
  return data.streakFreezes;
}

async function setNumFreezes(num: number): Promise<void> {
  const { error } = await DB_CLIENT
    .from(DB_TABLE_USER_PROFILE)
    .update({ streakFreezes: num })
    .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id);
  if (error)
    throw error;
}

// Always increase by 1.
export async function increaseStreakFreezes(): Promise<number> {
  const curr = await getNumFreezes();
  // Limit to upper bound.
  if (curr == MAX_STREAK_FREEZES)
    return curr;
  // This shouldn't happen.
  else if (curr > MAX_STREAK_FREEZES) {
    await setNumFreezes(MAX_STREAK_FREEZES);
    return MAX_STREAK_FREEZES;
  }
  await setNumFreezes(curr + 1);
  return curr + 1;
}

async function decreaseStreakFreezes(delta: number = 1): Promise<void> {
  const curr = await getNumFreezes();
  // Lower bound is 0.
  await setNumFreezes(Math.max(0, curr - delta));
}

export async function isStreakFrozen(): Promise<boolean> {
  const { data, error } = await DB_CLIENT
    .from(DB_TABLE_USER_PROFILE)
    .select("is_frozen")
    .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id)
    .single();
  if (error)
    throw error;
  return data.is_frozen;
}

async function getFreezeDate(): Promise<string | null> {
  const { data, error } = await DB_CLIENT
    .from(DB_TABLE_USER_PROFILE)
    .select("freezeDate")
    .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id)
    .single();
  if (error)
    throw error;
  return data.freezeDate;
}

async function setFreezeDate(date: string | null): Promise<void> {
  const { error } = await DB_CLIENT
    .from(DB_TABLE_USER_PROFILE)
    .update({ freezeDate: date })
    .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id);
  if (error)
    throw error;
}

async function setStreakFrozen(freezed: boolean): Promise<void> {
  const { error } = await DB_CLIENT
    .from(DB_TABLE_USER_PROFILE)
    .update({ is_frozen: freezed })
    .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id);
  if (error)
    throw error;

  const streakDiv = document.getElementById("streak");
  if (!streakDiv)
    return;
  if (freezed)
    streakDiv.classList.add("freezed");
  else
    streakDiv.classList.remove("freezed");
}

function useStreakFreeze(howMany: number = 1): void {
  setStreakFrozen(true);
  setFreezeDate(TODAY_DATE);
  decreaseStreakFreezes(howMany);
}

export async function resetStreak(): Promise<void> {
  await setStreak(0);
  await setStreakDate(null);
  await setStreakFrozen(false);
  await setFreezeDate(null);
  await setNumFreezes(0);
}

export async function initStreak(): Promise<StreakState> {
  const lastStreakDate = await getStreakDate();
  const lastFreezeDate = await getFreezeDate();

  // Never completed a lesson until now so there's no streak.
  if (lastStreakDate === null) {
    resetStreak();
    return { streakNum: 0, freezesNum: 0, isFrozen: false };
  }

  // Get yesterday date
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayDate = yesterday.toISOString().split("T")[0];

  // If the last lesson was not today and not yesterday...
  if (lastStreakDate < yesterdayDate) {
    // Count how many days have passed since the last freeze (or streak)
    const beginDate = lastFreezeDate !== null ? lastFreezeDate : lastStreakDate;
    const numDaysPassed = daysBetween(beginDate, TODAY_DATE);
    // If I have enough freezes left, i use them and freeze.
    // I use one less freeze because today a streak freeze hasn't been used yet.
    const numFreezesNeeded = numDaysPassed - 1;
    const numFreezesAvailable = await getNumFreezes();
    if (numFreezesNeeded > 0 && numFreezesNeeded <= numFreezesAvailable)
      useStreakFreeze(numFreezesNeeded);
    else
      resetStreak();
  }

  const streakNum = await getStreak();
  const freezesNum = await getNumFreezes();
  const isFrozen = await isStreakFrozen();
  return { streakNum, freezesNum, isFrozen };
}

function daysBetween(dateA: string, dateB: string) {
  const a = new Date(dateA + "T00:00:00Z");
  const b = new Date(dateB + "T00:00:00Z");
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}
