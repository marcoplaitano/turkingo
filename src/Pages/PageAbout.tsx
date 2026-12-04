import '../style/PageAbout.css'

import { getStreak, getNumFreezes, MAX_STREAK_FREEZES, resetStreak, type ThemeType } from "../globals";
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/Toast';
import { useCallback, useEffect, useState } from 'react';

export default function PageAbout() {
  const { signOut } = useAuth();
  const toast = useToast();
  const [streakNum, setStreakNum] = useState(0);
  const [numFreezes, setNumFreezes] = useState(0);
  const [theme, setTheme] = useState<ThemeType>("auto");

  // ── Data loading ──────────────────────────────────────────────────────────
  const loadData = useCallback(async () => {
    try {
      const currTheme = localStorage.getItem("theme") || "auto";
      setTheme(currTheme as ThemeType);
      setStreakNum(await getStreak());
      setNumFreezes(await getNumFreezes());
    } catch (err) {
      console.log(String(err));
    }
  }, []);

  useEffect(() => { loadData(); }, []);

  // ── Settings callbacks ──────────────────────────────────────────────────────────
  const handleResetStreak = async () => {
    try {
      await resetStreak();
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
          <p>A no-subscription alternative to Duolingo for English–Turkish language exercises.</p>
          <p>The source code is available on <a href="https://github.com/marcoplaitano/turkingo">Github</a>.</p>

          <h2>Streak</h2>
          <p>
            Complete at least one lesson per day to increase your streak.<br />
            For every lesson with 70% or more accuracy, you earn a streak freeze.
          </p>
          <p>
            Right now, your streak is 🔥{streakNum} and you have {numFreezes}/{MAX_STREAK_FREEZES} freezes left.
          </p>

          <h2>Input data</h2>
          <p>Asked a LLM model to give some examples that I then collected in a SQL database.<br />
            Slowly, I also add more items in the Data page.</p>

          <h2>Author</h2>
          <p>Marco Plaitano</p>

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
        </article>
      </main >
    </>
  );
}
