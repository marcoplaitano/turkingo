import '../style/EndOfLesson.css'


export const LessonMilestone = {
  None: 0,
  PerfectLesson: 1 << 0,
  ReachedNewLevel: 1 << 1,
  ChangedStreakNum: 1 << 2,
  ChangedNumFreezes: 1 << 3,
  ChangedStreakFrozen: 1 << 4
} as const;

export type LessonMilestone = number;


interface PropsEndOfLesson {
  milestones: LessonMilestone;
  onDone: (done: boolean) => void;
}

export default function EndOfLesson({ milestones, onDone }: PropsEndOfLesson) {
  return (
    <section className="completion-card" aria-labelledby="lesson-completed-title">
      <div className="completion-badge" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
      </div>

      <h2>Lesson completed!</h2>

      {milestones !== 0 &&
        <ul className="completion-milestones">
          {(milestones & LessonMilestone.ReachedNewLevel) !== 0 &&
            <li className="milestone-pill" id="milestone-level">
              <span className="milestone-icon" aria-hidden="true">🏅</span>
              <span>New level reached!</span>
            </li>
          }
          {(milestones & LessonMilestone.ChangedStreakFrozen) !== 0 &&
            <li className="milestone-pill" id="milestone-unfroze">
              <span className="milestone-icon" aria-hidden="true">🔥</span>
              <span>You unfroze and increased your streak!</span>
            </li>
          }
          {(milestones & LessonMilestone.ChangedStreakNum) !== 0 && (milestones & LessonMilestone.ChangedStreakFrozen) === 0 &&
            <li className="milestone-pill" id="milestone-streak">
              <span className="milestone-icon" aria-hidden="true">🔥</span>
              <span>You increased your streak!</span>
            </li>
          }
          {(milestones & LessonMilestone.PerfectLesson) !== 0 &&
            <li className="milestone-pill" id="milestone-perfect">
              <span className="milestone-icon" aria-hidden="true">🏆</span>
              <span>You scored a perfect lesson!</span>
            </li>
          }
          {(milestones & LessonMilestone.ChangedNumFreezes) !== 0 &&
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
