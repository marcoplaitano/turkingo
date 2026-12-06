import '../style/PageSettings.css'

import { type ThemeType } from "../globals";
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/Toast';
import { useCallback, useEffect, useState } from 'react';
import { DBStreak } from '../database/streak';
import { DBProfile } from '../database/profile';

interface PropsPageSettings {
  setStreakNum: (streakNum: number) => void;
  setDidLessonToday: (done: boolean) => void;
  setFreezesNum: (freezesNum: number) => void;
  setStreakFrozen: (frozen: boolean) => void;
  setUserXP: (xp: number) => void;
  setUserLevel: (level: number) => void;
}

export default function PageSettings({ setStreakNum, setDidLessonToday, setFreezesNum, setStreakFrozen, setUserXP, setUserLevel }: PropsPageSettings) {
  const { signOut } = useAuth();
  const toast = useToast();
  const [theme, setTheme] = useState<ThemeType>("auto");

  // ── Data loading ──────────────────────────────────────────────────────────
  const loadData = useCallback(async () => {
    try {
      const currTheme = localStorage.getItem("theme") || "auto";
      setTheme(currTheme as ThemeType);
    } catch (err) {
      console.log("error", String(err));
    }
  }, []);

  useEffect(() => { loadData(); }, []);

  // ── Settings callbacks ──────────────────────────────────────────────────────────
  const handleResetProgress = async () => {
    try {
      await DBStreak.resetStreak();
      await DBProfile.resetExperience();
      setStreakNum(0);
      setDidLessonToday(false);
      setFreezesNum(0);
      setStreakFrozen(false);
      setUserXP(0);
      setUserLevel(0);
      toast("Progress reset", "info");
    } catch (err) {
      console.error("Reset streak failed:", err);
      toast("Cannot reset streak!", "error");
    }
  };

  const handleChangePassword = async () => {
    try {
      throw new Error("NOT IMPLEMENTED");
    } catch (err) {
      console.error("Change password failed:", err);
      toast("Cannot change password!", "error");
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      console.log("User signed out");
      toast("Signed out", "info");
    } catch (err) {
      console.error("Sign out failed:", err);
      toast("Cannot sign out!", "error");
    }
  };

  const handleThemeChange = (theme: string, save: boolean = false) => {
    try {
      if (theme === "dark") {
        document.documentElement.classList.add("dark")
        document.documentElement.classList.remove("light")
        if (save) localStorage.setItem("theme", theme)
      }
      else if (theme === "light") {
        document.documentElement.classList.add("light")
        document.documentElement.classList.remove("dark")
        if (save) localStorage.setItem("theme", theme)
      }
      else if (theme === "auto") {
        document.documentElement.classList.add("auto");
        document.documentElement.classList.remove("light");
        document.documentElement.classList.remove("dark");
        localStorage.removeItem("theme");
        const q = window.matchMedia("(prefers-color-scheme: dark)");
        handleThemeChange(q.matches ? "dark" : "light", false);
      }
      try {
        document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#141622" : "#F8F9FA")
      }
      catch { }
      console.log("Theme set to:", theme);
    } catch (err) {
      console.error("Theme change failed:", err);
      toast("Cannot change theme!", "error");
    }
  };

  return (
    <>
      <main>
        <article>
          <div className="menu-buttons-container">
            <h2>Theme</h2>
            <div className="radio-container">
              {(["light", "auto", "dark"] as ThemeType[]).map((t) => (
                <label key={t} className="radio-item">
                  <input id="radio-item"
                    type="radio"
                    name="choice-theme"
                    value={t}
                    checked={theme === t}
                    onChange={() => {
                      setTheme(t);
                      handleThemeChange(t, true);
                    }}
                  />
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </label>
              ))}
            </div>

            <h2>Danger zone</h2>
            <button type="button" onClick={handleResetProgress}>
              Reset progress
            </button>
            <button type="button" onClick={handleChangePassword}>
              Change password
            </button>
            <button type="button" onClick={handleSignOut}>
              Sign out
            </button>
          </div>
        </article>
      </main >
    </>
  );
}
