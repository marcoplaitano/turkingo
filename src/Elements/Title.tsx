import { useEffect, useState } from 'react';
import '../style/Title.css'

interface PropsTitle {
  streakNum: number | null;
  streakFrozen: boolean | null;
}

export default function Title({ streakNum, streakFrozen }: PropsTitle) {
  const [titleStreakNum, setTitleStreakNum] = useState<number | null>(null);
  const [isFrozen, setIsFrozen] = useState<boolean>(false);

  useEffect(() => {
    if (streakNum !== null)
      setTitleStreakNum(streakNum);
    if (streakFrozen !== null)
      setIsFrozen(streakFrozen);
  }, [streakNum, streakFrozen]);

  return (
    <div className="title-streak-container">
      <h1 className='title' translate="no" title="TürKingo">TürKingo</h1>
      {titleStreakNum !== null &&
        <p id="streak" className={`fire-icon ${isFrozen ? "fire-frozen" : ""}`}>
          <span>🔥</span>
          <span id="streak-num">{titleStreakNum}</span>
        </p>
      }
    </div>
  );
}
