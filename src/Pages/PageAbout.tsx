import '../style/PageAbout.css'

import { getStreak, getNumFreezes, MAX_STREAK_FREEZES } from "../globals";
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/Toast';
import { useCallback, useEffect, useState } from 'react';

export default function PageAbout() {
  const { signOut } = useAuth();
  const toast = useToast();
  const [streakNum, setStreakNum] = useState(0);
  const [numFreezes, setNumFreezes] = useState(0);

  // ── Data loading ──────────────────────────────────────────────────────────

  const loadData = useCallback(async () => {
    try {
      setStreakNum(await getStreak());
      setNumFreezes(await getNumFreezes());
    } catch (err) {
      console.log(String(err));
    }
  }, []);

  useEffect(() => { loadData(); }, []);

  const handleResetStreak = async () => {
    try {
      throw new Error("NOT IMPLEMENTED");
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
