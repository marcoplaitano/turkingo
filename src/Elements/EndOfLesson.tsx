import '../style/EndOfLesson.css'

interface PropsEndOfLesson {
  perfectLesson: boolean;
  reachedNewLevel: boolean;
  changedStreakNum: boolean;
  changedNumFreezes: boolean;
  changedStreakFrozen: boolean;
  onDone: (done: boolean) => void;
}

export default function EndOfLesson({ perfectLesson, reachedNewLevel, changedStreakNum, changedNumFreezes, changedStreakFrozen, onDone, }: PropsEndOfLesson) {
  return (
    <section className="completion-card" aria-labelledby="lesson-completed-title">
      <div className="completion-badge" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
      </div>

      <h2>Lesson completed!</h2>

      {(perfectLesson || reachedNewLevel || changedStreakFrozen || changedStreakNum || changedNumFreezes) &&
        <ul className="completion-milestones">
          {reachedNewLevel &&
            <li className="milestone-pill" id="milestone-level">
              <span className="milestone-icon" aria-hidden="true">🏅</span>
              <span>New level reached!</span>
            </li>
          }
          {changedStreakFrozen &&
            <li className="milestone-pill" id="milestone-unfroze">
              <span className="milestone-icon" aria-hidden="true">🔥</span>
              <span>You unfroze and increased your streak!</span>
            </li>
          }
          {changedStreakNum && !changedStreakFrozen &&
            <li className="milestone-pill" id="milestone-streak">
              <span className="milestone-icon" aria-hidden="true">🔥</span>
              <span>You increased your streak!</span>
            </li>
          }
          {perfectLesson &&
            <li className="milestone-pill" id="milestone-perfect">
              <span className="milestone-icon" aria-hidden="true">🏆</span>
              <span>You scored a perfect lesson!</span>
            </li>
          }
          {changedNumFreezes &&
            <li className="milestone-pill" id="milestone-freezes">
              <span className="milestone-icon" aria-hidden="true">🧊</span>
              <span>You gained a new streak freeze!</span>
            </li>
          }
        </ul>
      }

      <div className="completion-actions">
        <button
          type="button"
          className="btn btn-next"
          onClick={() => onDone(false)}
        >
          New lesson
        </button>
      </div>
    </section>
  );
}
