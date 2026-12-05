import { MAX_STREAK_FREEZES } from '../database/streak';
import '../style/PageAbout.css'

interface PropsPageAbout {
  username: string;
  streakNum: number | null;
  numFreezes: number | null;
}

export default function PageAbout({ username, streakNum, numFreezes }: PropsPageAbout) {
  return (
    <>
      <main>
        <article id="article-about">
          {username && <h2>Hi, {username}!</h2>}
          <p>This is a no-subscription alternative to Duolingo for English–Turkish language exercises.</p>

          <br />

          <h2>Your Progress</h2>
          <div className="progress-container">
            <div className="stats-grid">
              <div className="stat-box streak">
                <span className="stat-icon">🔥</span>
                <div className="stat-info">
                  <span className="stat-value">{streakNum} {streakNum === 1 ? "Day" : "Days"}</span>
                  <span className="stat-label">Current Streak</span>
                </div>
              </div>

              <div className="stat-box freeze">
                <span className="stat-icon">🧊</span>
                <div className="stat-info">
                  <span className="stat-value">{numFreezes} / {MAX_STREAK_FREEZES}</span>
                  <span className="stat-label">Streak Freezes</span>
                </div>
              </div>
            </div>

            <p><strong>Keep it alive:</strong> Complete 1 lesson before midnight to extend your
              streak.</p>
            <p><strong>Earn freezes:</strong> Score <strong>70% or higher</strong> in any lesson to
              gain a freeze.</p>
            <p><strong>Auto-protect:</strong> Miss a day? A freeze is consumed automatically to save
              your streak.</p>
          </div>

          <br />
          <h2>Author</h2>
          <p>Marco Plaitano</p>
          <p>The source code is available on <a href="https://github.com/marcoplaitano/turkingo">Github</a>.</p>

        </article>
      </main >
    </>
  );
}
