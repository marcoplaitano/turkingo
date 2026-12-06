import { useEffect, useState } from 'react';
import { DBProfile } from '../database/profile';
import { MAX_STREAK_FREEZES } from '../database/streak';
import '../style/PageAbout.css'

type LevelRange = {
  min: number;
  max: number;
  label: string;
};

const levelRanges: LevelRange[] = [
  { min: 0, max: 0, label: "Merhaba! Let's start with the basics." },
  { min: 1, max: 1, label: "Already past the first step." },
  { min: 2, max: 2, label: "Look at you go!" },
  { min: 3, max: 3, label: "You're getting into a rhythm." },
  { min: 4, max: 4, label: "Some words are starting to stick." },
  { min: 5, max: 5, label: "Not bad at all." },
  { min: 6, max: 6, label: "The awkward beginning is behind you." },
  { min: 7, max: 7, label: "This is turning into a habit." },
  { min: 8, max: 8, label: "You know more than you think." },
  { min: 9, max: 9, label: "Almost double digits." },
  { min: 10, max: 10, label: "On. Double digits. Aferin!" },
  { min: 11, max: 15, label: "Aferin sana. Keep going." },
  { min: 16, max: 20, label: "Çok iyi gidiyorsun." },
  { min: 21, max: 25, label: "Turkish is starting to make sense." },
  { min: 26, max: 30, label: "Hadi bakalım, you're on a roll." },
  { min: 31, max: 35, label: "Harika. Your sentences are getting longer." },
  { min: 36, max: 40, label: "You could order çay in Istanbul now." },
  { min: 41, max: 50, label: "Çok iyi. Your Turkish is getting sharp." },
  { min: 51, max: 60, label: "Eline sağlık!" },
  { min: 61, max: 70, label: "Even the suffixes are clicking." },
  { min: 71, max: 80, label: "You're translating less and thinking more." },
  { min: 81, max: 90, label: "Fluency is close." },
  { min: 91, max: 100, label: "Usta! You're Turkish now!" },
];

function getLevelLabel(level: number): string {
  const safeLevel = Math.max(0, level);
  return levelRanges.find(
    range => safeLevel >= range.min && safeLevel <= range.max
  )?.label ?? "You're the best!";
}

interface PropsPageAbout {
  username: string;
  didLessonToday: boolean;
  userLevel: number;
  userXP: number;
  streakNum: number | null;
  isFrozen: boolean | null;
  numFreezes: number | null;
}

export default function PageAbout({ username, didLessonToday, userLevel, userXP, streakNum, isFrozen, numFreezes }: PropsPageAbout) {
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
                  <span className="stat-value">{didLessonToday ? "Done!" : "Hurry up"}</span>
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
                  <span className="stat-label">{getLevelLabel(userLevel)}</span>
                </div>
              </div>
              <div className="stat-box streak">
                <span className={`stat-icon ${isFrozen ? "fire-frozen" : ""}`}>🔥</span>
                <div className="stat-info">
                  <span className="stat-value">{streakNum} {streakNum === 1 ? "Day" : "Days"}</span>
                  <span className="stat-label">{isFrozen ? "Streak frozen!" : "Current Streak"}</span>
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
