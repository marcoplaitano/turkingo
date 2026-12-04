import { useEffect, useState } from 'react';
import '../style/Title.css'

interface PropsTitle {
  titleStreakNum: number | null;
  titleStreakFrozen: boolean | null;
}

export default function Title({ titleStreakNum, titleStreakFrozen }: PropsTitle) {
  const [streakNum, setStreakNum] = useState<number | null>(null);
  const [isFrozen, setIsFrozen] = useState<boolean>(false);

  useEffect(() => {
    if (titleStreakNum !== null)
      setStreakNum(titleStreakNum);
    if (titleStreakFrozen !== null)
      setIsFrozen(titleStreakFrozen);
  }, [titleStreakNum, titleStreakFrozen]);

  return (
    <div className="title-streak-container">
      <h1 className='title' translate="no" title="TürKingo">TürKingo</h1>
      {titleStreakNum !== null &&
        <p id="streak" className={`fire-icon ${isFrozen ? "fire-frozen" : ""}`}>
          <span>🔥</span>
          <span id="streak-num">{streakNum}</span>
        </p>
      }
    </div>
  );
}
