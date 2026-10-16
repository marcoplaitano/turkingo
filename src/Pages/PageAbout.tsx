import '../style/PageAbout.css'

import { getStreak, getNumFreezes, MAX_STREAK_FREEZES, getStreakDate } from "../globals";

export default function PageAbout() {
  const streak = getStreak();
  const streakDate = getStreakDate();
  const numFreezes = getNumFreezes();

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
            Right now, your streak is 🔥{streak} and you have {numFreezes}/{MAX_STREAK_FREEZES} freezes left.
          </p>

          <h2>Input data</h2>
          <p>Asked a LLM model to give some examples that I then collected in a SQL database.<br />
            Slowly, I also add more items in the Data page.</p>

          <h2>Author</h2>
          <p>Marco Plaitano</p>
        </article>
      </main>
    </>
  );
}
