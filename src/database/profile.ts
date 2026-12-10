import { DB_CLIENT, DB_TABLE_USER_PROFILE } from "../globals";



interface UserExperience {
  level: number;
  xp: number;
};

interface UserData {
  username: string;
  experience: UserExperience;
};

export const DBProfile = {
  async getUsername(): Promise<string> {
    const { data, error } = await DB_CLIENT
      .from(DB_TABLE_USER_PROFILE)
      .select("username")
      .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id)
      .single();
    if (error)
      throw error;

    return data.username;
  },

  async getUserLevel(): Promise<number> {
    const { data, error } = await DB_CLIENT
      .from(DB_TABLE_USER_PROFILE)
      .select("level")
      .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id)
      .single();
    if (error)
      throw error;

    return data.level;
  },

  async getUserXP(): Promise<number> {
    const { data, error } = await DB_CLIENT
      .from(DB_TABLE_USER_PROFILE)
      .select("xp")
      .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id)
      .single();
    if (error)
      throw error;

    return data.xp;
  },

  async getUserData(): Promise<UserData> {
    const { data, error } = await DB_CLIENT
      .from(DB_TABLE_USER_PROFILE)
      .select("username, level, xp")
      .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id)
      .single();
    if (error)
      throw error;

    return { username: data.username, experience: { level: data.level, xp: data.xp } };
  },

  async setUserXP(xp: number, currLevel: number): Promise<UserExperience> {
    const { error } = await DB_CLIENT
      .from(DB_TABLE_USER_PROFILE)
      .update({ xp: xp })
      .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id);
    if (error)
      throw error;

    if (this.nextLevelReached(currLevel, xp))
      return await this.increaseUserLevel(currLevel, xp);
    return { level: currLevel, xp };
  },

  async setUserLevel(level: number): Promise<void> {
    const { error } = await DB_CLIENT
      .from(DB_TABLE_USER_PROFILE)
      .update({ level: level })
      .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id);
    if (error)
      throw error;
  },

  async increaseUserLevel(currLevel: number, currXP: number): Promise<UserExperience> {
    const residualXP = Math.max(0, currXP - this.xpForNextLevel(currLevel));
    await this.setUserLevel(currLevel + 1);
    await this.setUserXP(residualXP, currLevel + 1);
    return { level: currLevel + 1, xp: residualXP };
  },

  async resetExperience(): Promise<void> {
    const { error } = await DB_CLIENT
      .from(DB_TABLE_USER_PROFILE)
      .update({ level: 0, xp: 0 })
      .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id);
    if (error)
      throw error;
  },

  xpForNextLevel(level: number): number {
    return this.xpForLevel(level + 1);
  },

  xpForLevel(level: number): number {
    return Math.round(120 * Math.pow(Math.max(1, level), 1.75));
  },

  nextLevelReached(level: number, currXP: number): boolean {
    return currXP >= this.xpForNextLevel(level);
  }

};
