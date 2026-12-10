import Navbar from "./Elements/Navbar.tsx";
import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { DB_CLIENT, LanguageItemData } from "./globals.tsx";
import Loader from "./Elements/Loader.tsx";
import ErrorComponent from "./Elements/ErrorComponent.tsx";
import { useToast } from "./context/Toast.tsx";
import { usePage } from "./context/PageContext.tsx";
import { DBProfile } from "./database/profile.ts";
import { DBStreak, TODAY_DATE } from "./database/streak.ts";
import { DBLanguageData } from "./database/languageData.ts";

const PageExercise = lazy(() => import("./Pages/PageExercise.tsx"));
const PageData = lazy(() => import("./Pages/PageData.tsx"));
const PageAbout = lazy(() => import("./Pages/PageAbout.tsx"));
const PageSettings = lazy(() => import("./Pages/PageSettings.tsx"));

export default function App() {
  const toast = useToast();
  const { currentPage } = usePage();
  const [username, setUsername] = useState("");
  const [didLessonToday, setDidLessonToday] = useState(false);
  const [streakNum, setStreakNum] = useState<number | null>(null);
  const [streakFrozen, setStreakFrozen] = useState<boolean | null>(null);
  const [numFreezes, setNumFreezes] = useState<number | null>(null);
  const [userLevel, setUserLevel] = useState(0);
  const [userXP, setUserXP] = useState(0);
  const [data, setData] = useState<LanguageItemData[]>([]);
  const [loadingText, setLoadingText] = useState("");
  const [loadError, setLoadError] = useState<string | null>(null);

  // ── Data loading ──────────────────────────────────────────────────────────

  const loadData = useCallback(async () => {
    setLoadError(null);
    try {
      // Load user data from database.
      setLoadingText("Remembering who you are...");
      const userData = await DBProfile.getUserData();
      setUsername(userData.username);
      setUserLevel(userData.experience.level);
      setUserXP(userData.experience.xp);
      // Load streak state from database.
      setLoadingText("Fetching your streak...");
      const streakState = await DBStreak.initStreak();
      if (streakState.isFrozen)
        toast("Your streak is frozen!", "streak");
      setStreakNum(streakState.streakNum);
      setStreakFrozen(streakState.isFrozen);
      setNumFreezes(streakState.freezesNum);
      setDidLessonToday(streakState.lastStreakDate === TODAY_DATE);
      // Load language data from database.
      setLoadingText("Preparing your exercises...");
      setData(await DBLanguageData.getData());
    } catch (err) {
      setLoadError(String(err));
    } finally {
      setLoadingText("");
    }
  }, [DB_CLIENT]);

  useEffect(() => { loadData(); }, [loadData]);

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      <Navbar streakNum={streakNum} streakFrozen={streakFrozen} streakDoneToday={didLessonToday} />
      <Suspense fallback={<main></main>}>
        <>
          {!loadError && !loadingText &&
            <div style={{ display: currentPage === "Exercise" ? "contents" : "none" }}>
              <PageExercise numFreezes={numFreezes} streakFrozen={streakFrozen} setStreakNum={setStreakNum} setFreezesNum={setNumFreezes} setStreakFrozen={setStreakFrozen} userXP={userXP} setUserXP={setUserXP} userLevel={userLevel} setUserLevel={setUserLevel} setDidLessonToday={setDidLessonToday} data={data} />
            </div>
          }

          {!loadError && !loadingText &&
            <div style={{ display: currentPage === "Data" ? "block" : "none" }}>
              <PageData data={data} setData={setData} />
            </div>
          }

          {!loadingText &&
            <div style={{ display: currentPage === "About" ? "block" : "none" }}>
              <PageAbout username={username} didLessonToday={didLessonToday} userLevel={userLevel} userXP={userXP} streakNum={streakNum} isFrozen={streakFrozen} numFreezes={numFreezes} />
            </div>
          }

          {!loadError && !loadingText &&
            <div style={{ display: currentPage === "Settings" ? "block" : "none" }}>
              <PageSettings setStreakNum={setStreakNum} setDidLessonToday={setDidLessonToday} setFreezesNum={setNumFreezes} setStreakFrozen={setStreakFrozen} setUserXP={setUserXP} setUserLevel={setUserLevel} />
            </div>
          }
        </>
      </Suspense>
      {loadError && <ErrorComponent message="Failed to load data!" details={loadError} />}
      {loadingText && <Loader text={loadingText} />}
    </>
  );
}
