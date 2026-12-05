import Navbar from "./Elements/Navbar.tsx";
import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { DB_CLIENT, DB_TABLE_USER_LANGUAGEDATA, getUsername, initStreak, LanguageItemData, type RawItem } from "./globals.tsx";
import Loader from "./Elements/Loader.tsx";
import ErrorComponent from "./Elements/ErrorComponent.tsx";
import { useToast } from "./context/Toast.tsx";
import { usePage } from "./context/PageContext.tsx";

const PageExercise = lazy(() => import("./Pages/PageExercise.tsx"));
const PageData = lazy(() => import("./Pages/PageData.tsx"));
const PageAbout = lazy(() => import("./Pages/PageAbout.tsx"));
const PageSettings = lazy(() => import("./Pages/PageSettings.tsx"));

export default function App() {
  const toast = useToast();
  const { currentPage } = usePage();
  const [username, setUsername] = useState("");
  const [streakNum, setStreakNum] = useState<number | null>(null);
  const [streakFrozen, setStreakFrozen] = useState<boolean | null>(null);
  const [numFreezes, setNumFreezes] = useState<number | null>(null);
  const [data, setData] = useState<LanguageItemData[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // ── Data loading ──────────────────────────────────────────────────────────

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      // Load streak state from database.
      const { streakNum, freezesNum, isFrozen } = await initStreak();
      if (isFrozen)
        toast("Your streak is frozen!", "streak");
      setStreakNum(streakNum);
      setStreakFrozen(isFrozen);
      setNumFreezes(freezesNum);
      // Load username from database.
      setUsername(await getUsername());
      // Load language data from database.
      const res = await DB_CLIENT.from(DB_TABLE_USER_LANGUAGEDATA).select("*", { count: "exact" }).order("id", { ascending: true });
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

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      <Navbar streakNum={streakNum} streakFrozen={streakFrozen} />
      <Suspense fallback={<main></main>}>
        <>
          {!loadError && !loading &&
            <div style={{ display: currentPage === "Exercise" ? "contents" : "none" }}>
              <PageExercise numFreezes={numFreezes} streakFrozen={streakFrozen} setStreakNum={setStreakNum} setFreezesNum={setNumFreezes} setStreakFrozen={setStreakFrozen} data={data} />
            </div>
          }

          {!loadError && !loading &&
            <div style={{ display: currentPage === "Data" ? "block" : "none" }}>
              <PageData data={data} setData={setData} />
            </div>
          }

          {!loading &&
            <div style={{ display: currentPage === "About" ? "block" : "none" }}>
              <PageAbout username={username} streakNum={streakNum} numFreezes={numFreezes} />
            </div>
          }

          {!loadError && !loading &&
            <div style={{ display: currentPage === "Settings" ? "block" : "none" }}>
              <PageSettings setStreakNum={setStreakNum} setFreezesNum={setNumFreezes} setStreakFrozen={setStreakFrozen} />
            </div>
          }
        </>
      </Suspense>
      {loadError && <ErrorComponent message="Failed to load data!" details={loadError} />}
      {loading && <Loader text="Loading data..." />}
    </>
  );
}
