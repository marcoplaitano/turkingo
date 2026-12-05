import { DB_CLIENT, LanguageItemData, type RawItem } from "../globals";

const DB_TABLE_USER_LANGUAGEDATA = "user_language_data";

export const DBLanguageData = {
  async getData(): Promise<LanguageItemData[]> {
    const { data, error } = await DB_CLIENT
      .from(DB_TABLE_USER_LANGUAGEDATA)
      .select("*", { count: "exact" })
      .order("id", { ascending: true });
    if (error)
      throw error;
    return (data as RawItem[]).map((r) => new LanguageItemData(r));
  },

  async addItem(item: RawItem): Promise<void> {
    const res = await DB_CLIENT
      .from(DB_TABLE_USER_LANGUAGEDATA).insert(item);
    if (res.status !== 201)
      throw res.error;
  },
}
