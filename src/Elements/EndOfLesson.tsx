import { useState } from 'react';
import '../style/EndOfLesson.css'

const sentences = [
  "Consistency beats intensity.",
  "Be a good man. Practice every day!",
  "Keep learning something new.",
  "Every day is a new opportunity.",
  "Stay curious!",
  "Keep the momentum going!"
];

interface PropsEndOfLesson {
  changedStreakNum: boolean;
  changedNumFreezes: boolean;
  changedStreakFrozen: boolean;
  onDone: (done: boolean) => void;
}

export default function EndOfLesson({ changedStreakNum, changedNumFreezes, changedStreakFrozen, onDone, }: PropsEndOfLesson) {
  const [sentence, _] = useState<string>(sentences[Math.floor(Math.random() * sentences.length)]);

  return (
    <section className="completion-card" aria-labelledby="lesson-completed-title">
      <div className="completion-badge" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
      </div>

      <h2>Lesson completed!</h2>

      {(changedStreakFrozen || changedStreakNum || changedNumFreezes) &&
        <ul className="completion-milestones">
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
          {changedNumFreezes &&
            <li className="milestone-pill" id="milestone-freezes">
              <span className="milestone-icon" aria-hidden="true">🧊</span>
              <span>You gained a new streak freeze!</span>
            </li>
          }
        </ul>
      }

      <p className="completion-subtitle">{sentence}</p>

      <div className="completion-actions">
        <button
          type="button"
          className="btn btn-next"
          onClick={() => onDone(false)}
        >
          Next lesson
        </button>
      </div>
    </section>
  );
}
