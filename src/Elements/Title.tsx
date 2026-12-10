import { useEffect, useState } from 'react';
import '../style/Title.css'

interface PropsTitle {
  streakNum?: number | null;
  streakFrozen?: boolean | null;
  streakDoneToday?: boolean;
}

export default function Title({ streakNum, streakFrozen, streakDoneToday }: PropsTitle) {
  const [titleStreakNum, setTitleStreakNum] = useState<number | null>(null);
  const [isFrozen, setIsFrozen] = useState<boolean>(false);
  const [isDoneToday, setIsDoneToday] = useState<boolean>(false);

  useEffect(() => {
    if (streakNum != null)
      setTitleStreakNum(streakNum);
    if (streakFrozen != null)
      setIsFrozen(streakFrozen);
    if (streakDoneToday != null)
      setIsDoneToday(streakDoneToday);
  }, [streakNum, streakFrozen, streakDoneToday]);

  return (
    <div className="title-streak-container">
      <h1 className='title' translate="no" title="TürKingo">TürKingo</h1>
      {titleStreakNum !== null &&
        <p id="streak" className={`fire-icon ${isFrozen ? "fire-frozen" : !isDoneToday ? "fire-notDone" : ""}`}>
          <span>🔥</span>
          <span id="streak-num">{titleStreakNum}</span>
        </p>
      }
    </div>
  );
}
