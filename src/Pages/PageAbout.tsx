import { useEffect, useState } from 'react';
import { DBProfile } from '../database/profile';
import { MAX_STREAK_FREEZES } from '../database/streak';
import '../style/PageAbout.css'

interface PropsPageAbout {
  username: string;
  didLessonToday: boolean;
  userLevel: number;
  userXP: number;
  streakNum: number | null;
  numFreezes: number | null;
}

export default function PageAbout({ username, didLessonToday, userLevel, userXP, streakNum, numFreezes }: PropsPageAbout) {
  const [levelXPProgress, setLevelXPProgress] = useState(0);

  // TODO: maybe not needed the useEffect.
  useEffect(() => {
    const progress = Math.min(100, Math.max(0, Math.round((userXP / DBProfile.xpForNextLevel(userLevel)) * 100)));
    setLevelXPProgress(progress);
  }, [userXP, userLevel]);

  const circleStyle = {
    "--progress": levelXPProgress,
  } as React.CSSProperties;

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
              <div className={`stat-box daily-status ${didLessonToday ? "completed" : "pending"}`}>
                <span className="stat-icon">{didLessonToday ? "✨" : "⏳"}</span>
                <div className="stat-info">
                  <span className="stat-value">{didLessonToday ? "Done!" : "Not Yet"}</span>
                  <span className="stat-label">Today's Lesson</span>
                </div>
              </div>

              <div className="stat-box level">
                <div className="xp-circle" style={circleStyle}>
                  <svg viewBox="0 0 36 36" className="circular-chart">
                    <path className="circle-bg"
                      d="M18 2.0845
                          a 15.9155 15.9155 0 0 1 0 31.831
                          a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path className="circle-fill"
                      strokeDasharray="100, 100"
                      d="M18 2.0845
                          a 15.9155 15.9155 0 0 1 0 31.831
                          a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                </div>
                <div className="stat-info">
                  <span className="stat-value">Level {userLevel}</span>
                  <span className="stat-label">Still a novice</span>
                </div>
              </div>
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

            <p><b>Keep it alive:</b> Complete at least <b>one</b> lesson before midnight to extend your
              streak.</p>
            <p><b>Earn freezes:</b> Complete a <b>perfect</b> lesson to
              gain a freeze.</p>
            <p><b>Auto-protect:</b> Miss a day? A freeze is consumed automatically to save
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
