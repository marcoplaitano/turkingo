import '../style/PageAbout.css'

import { MAX_STREAK_FREEZES, resetStreak, type ThemeType } from "../globals";
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/Toast';
import { useCallback, useEffect, useState } from 'react';

interface PropsPageAbout {
  username: string;
  streakNum: number | null;
  numFreezes: number | null;
  setStreakNum: (streakNum: number) => void;
  setFreezesNum: (freezesNum: number) => void;
  setStreakFrozen: (frozen: boolean) => void;
}

export default function PageAbout({ username, streakNum, numFreezes, setStreakNum, setFreezesNum, setStreakFrozen }: PropsPageAbout) {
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
  const handleResetStreak = async () => {
    try {
      await resetStreak();
      setStreakNum(0);
      setFreezesNum(0);
      setStreakFrozen(false);
      toast("Streak reset", "info");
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
          {username && <p>Hi, {username}!</p>}
          <p>
            Complete at least one lesson per day to increase your streak.<br />
            For every lesson with 70% or more accuracy, you earn a streak freeze.
          </p>
          {streakNum !== null && numFreezes !== null &&
            <p>
              Right now, your streak is 🔥{streakNum} and you have {numFreezes}/{MAX_STREAK_FREEZES} freezes left.
            </p>
          }

          <hr />
          <h2>Settings</h2>
          <div className="menu-buttons-container">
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
            <button type="button" onClick={handleResetStreak}>
              Reset streak
            </button>
            <button type="button" onClick={handleChangePassword}>
              Change password
            </button>
            <button type="button" onClick={handleSignOut}>
              Sign out
            </button>
          </div>

          <hr />
          <h2>Author</h2>
          <p>Marco Plaitano</p>

        </article>
      </main >
    </>
  );
}
