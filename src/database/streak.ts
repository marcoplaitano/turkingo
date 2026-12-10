import { DB_CLIENT, DB_TABLE_USER_PROFILE } from "../globals";

export const TODAY_DATE = new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"


export function calculateMaxNumFreezes(userLevel: number): number {
  if (userLevel < 10)
    return 3;
  else if (userLevel < 25)
    return 4;
  else if (userLevel < 50)
    return 5;
  else if (userLevel < 75)
    return 6;
  return 7;
}

function daysBetween(dateA: string, dateB: string) {
  const a = new Date(dateA + "T00:00:00Z");
  const b = new Date(dateB + "T00:00:00Z");
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

async function useStreakFreeze(howMany: number = 1): Promise<void> {
  await DBStreak.setStreakFrozen(true);
  await DBStreak.setFreezeDate(TODAY_DATE);
  await DBStreak.decreaseStreakFreezes(howMany);
}

interface StreakState {
  streakNum: number;
  freezesNum: number;
  isFrozen: boolean;
  lastStreakDate: string;
}


export const DBStreak = {
  async getStreak(): Promise<number> {
    const { data, error } = await DB_CLIENT
      .from(DB_TABLE_USER_PROFILE)
      .select("streak")
      .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id)
      .single();
    if (error)
      throw error;

    return data.streak;
  },

  async setStreak(num: number): Promise<void> {
    const { error } = await DB_CLIENT
      .from("profiles")
      .update({ streak: num })
      .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id);
    if (error)
      throw error;
  },

  async getStreakDate(): Promise<string | null> {
    const { data, error } = await DB_CLIENT
      .from(DB_TABLE_USER_PROFILE)
      .select("streakLastDate")
      .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id)
      .single();
    if (error)
      throw error;
    return data.streakLastDate;
  },

  async updateStreak(): Promise<number | null> {
    if (await this.getStreakDate() === TODAY_DATE)
      return null;
    const streakNum = await this.getStreak() + 1;
    await this.setStreak(streakNum);
    await this.setStreakDate(TODAY_DATE);
    await this.setStreakFrozen(false);
    return streakNum;
  },

  async setStreakDate(date: string | null): Promise<void> {
    const { error } = await DB_CLIENT
      .from(DB_TABLE_USER_PROFILE)
      .update({ streakLastDate: date })
      .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id);
    if (error)
      throw error;
  },

  async getNumFreezes(): Promise<number> {
    const { data, error } = await DB_CLIENT
      .from(DB_TABLE_USER_PROFILE)
      .select("streakFreezes")
      .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id)
      .single();
    if (error)
      throw error;
    return data.streakFreezes;
  },

  async setNumFreezes(num: number): Promise<void> {
    const { error } = await DB_CLIENT
      .from(DB_TABLE_USER_PROFILE)
      .update({ streakFreezes: num })
      .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id);
    if (error)
      throw error;
  },

  // Always increase by 1.
  async increaseStreakFreezes(max: number): Promise<number> {
    const curr = await this.getNumFreezes();
    // Limit to upper bound.
    if (curr == max)
      return curr;
    // This shouldn't happen.
    else if (curr > max) {
      await this.setNumFreezes(max);
      return max;
    }
    await this.setNumFreezes(curr + 1);
    return curr + 1;
  },

  async decreaseStreakFreezes(delta: number = 1): Promise<void> {
    const curr = await this.getNumFreezes();
    // Lower bound is 0.
    await this.setNumFreezes(Math.max(0, curr - delta));
  },

  async isStreakFrozen(): Promise<boolean> {
    const { data, error } = await DB_CLIENT
      .from(DB_TABLE_USER_PROFILE)
      .select("is_frozen")
      .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id)
      .single();
    if (error)
      throw error;
    return data.is_frozen;
  },

  async getFreezeDate(): Promise<string | null> {
    const { data, error } = await DB_CLIENT
      .from(DB_TABLE_USER_PROFILE)
      .select("freezeDate")
      .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id)
      .single();
    if (error)
      throw error;
    return data.freezeDate;
  },

  async setFreezeDate(date: string | null): Promise<void> {
    const { error } = await DB_CLIENT
      .from(DB_TABLE_USER_PROFILE)
      .update({ freezeDate: date })
      .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id);
    if (error)
      throw error;
  },

  async setStreakFrozen(freezed: boolean): Promise<void> {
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
  },

  async resetStreak(): Promise<void> {
    await this.setStreak(0);
    await this.setStreakDate(null);
    await this.setStreakFrozen(false);
    await this.setFreezeDate(null);
    await this.setNumFreezes(0);
  },

  async initStreak(): Promise<StreakState> {
    const lastStreakDate = await this.getStreakDate();
    const lastFreezeDate = await this.getFreezeDate();

    // Never completed a lesson until now so there's no streak.
    if (lastStreakDate === null) {
      await this.resetStreak();
      return { streakNum: 0, freezesNum: 0, isFrozen: false, lastStreakDate: "" };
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
      const numFreezesAvailable = await this.getNumFreezes();
      if (numFreezesNeeded > 0 && numFreezesNeeded <= numFreezesAvailable)
        await useStreakFreeze(numFreezesNeeded);
      else
        await this.resetStreak();
    }

    const streakNum = await this.getStreak();
    const freezesNum = await this.getNumFreezes();
    const isFrozen = await this.isStreakFrozen();
    return { streakNum, freezesNum, isFrozen, lastStreakDate };
  },
}
