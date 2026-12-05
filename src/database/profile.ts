import { DB_CLIENT, DB_TABLE_USER_PROFILE } from "../globals";


interface UserData {
  username: string;
  level: number;
  xp: number;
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

    return { username: data.username, level: data.level, xp: data.xp };
  },

  async setUserXP(xp: number): Promise<void> {
    const { error } = await DB_CLIENT
      .from(DB_TABLE_USER_PROFILE)
      .update({ xp: xp })
      .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id);
    if (error)
      throw error;
  },

  async setUserLevel(level: number): Promise<void> {
    const { error } = await DB_CLIENT
      .from(DB_TABLE_USER_PROFILE)
      .update({ level: level })
      .eq("user_id", (await DB_CLIENT.auth.getUser()).data.user!.id);
    if (error)
      throw error;
  }
};
