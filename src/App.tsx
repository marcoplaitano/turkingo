import Navbar from './Elements/Navbar.tsx'
import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { DB_CLIENT, DB_TABLE_NAME_DATA, getStreak, initStreak, LanguageItemData, type RawItem } from './globals.tsx';
import Loader from './Elements/Loader.tsx';
import ErrorComponent from './Elements/ErrorComponent.tsx';
import { useToast } from "./Elements/Toast.tsx";
import { usePage } from './Elements/PageContext.tsx';

const PageExercise = lazy(() => import("./Pages/PageExercise.tsx"));
const PageData = lazy(() => import("./Pages/PageData.tsx"));
const PageAbout = lazy(() => import("./Pages/PageAbout.tsx"));

export default function App() {
  const toast = useToast();
  const { currentPage } = usePage();
  const [streakTitle, setStreakTitle] = useState<number>(getStreak());
  const [data, setData] = useState<LanguageItemData[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // ── Data loading ──────────────────────────────────────────────────────────

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await DB_CLIENT.from(DB_TABLE_NAME_DATA).select("*", { count: "exact" }).order("id", { ascending: true });
      if (res.status !== 200)
        throw new Error(res.error?.message ?? "DB error");
      setData((res.data as RawItem[]).map((r) => new LanguageItemData(r)));
    } catch (err) {
      setLoadError(String(err));
    } finally {
      setLoading(false);
    }
  }, [DB_CLIENT]);

  useEffect(() => { loadData(); }, [loadData]);

  // Init streak count.
  useEffect(() => {
    const wasFreezed = initStreak();
    if (wasFreezed)
      toast("Your streak is frozen!", "streak");
    setStreakTitle(getStreak());
  }, []);

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      <Navbar streakTitle={streakTitle} />
      <Suspense fallback={<main></main>}>
        <>
          {!loadError && !loading &&
            <div style={{ display: currentPage === 'Exercise' ? 'contents' : 'none' }}>
              <PageExercise setStreakTitle={setStreakTitle} data={data} />
            </div>
          }

          {!loadError && !loading &&
            <div style={{ display: currentPage === 'Data' ? 'block' : 'none' }}>
              <PageData data={data} setData={setData} />
            </div>
          }

          {!loading &&
            <div style={{ display: currentPage === 'About' ? 'block' : 'none' }}>
              <PageAbout />
            </div>
          }
        </>
      </Suspense>
      {loadError && <ErrorComponent message="Failed to load data!" details={loadError} />}
      {loading && <Loader text="Loading data..." />}
    </>
  );
}
