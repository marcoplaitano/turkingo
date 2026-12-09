import '../style/ProgressBar.css'

import { useLayoutEffect, useRef, useState } from "react";

import { ExerciseResult, ExerciseResultID, NUM_EXERCISES_PER_LESSON } from '../globals';

interface PropsProgressBar {
  exerciseNum: number;
  progress: ExerciseResult[];
}

export default function ProgressBar({ exerciseNum, progress }: PropsProgressBar) {
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const [segWidth, setSegWidth] = useState(0);
  const NUM_EXERCISES_DONE = Math.max(exerciseNum, progress.length);
  const PROGRESS_BAR_GAP = 3 * (NUM_EXERCISES_PER_LESSON - 1);

  useLayoutEffect(() => {
    const updateSegWidth = () => {
      const progressBarEl = progressBarRef.current;
      if (!progressBarEl) return;

      const width = progressBarEl.clientWidth;
      const calculatedWidth = (width - PROGRESS_BAR_GAP) / NUM_EXERCISES_PER_LESSON;
      setSegWidth(Math.max(0, calculatedWidth));
    };

    updateSegWidth();
    window.addEventListener('resize', updateSegWidth);
    return () => window.removeEventListener('resize', updateSegWidth);
  }, [PROGRESS_BAR_GAP]);

  return (
    <div id="progress-container">
      <div id="progress-bar" ref={progressBarRef}>
        {Array.from({ length: NUM_EXERCISES_DONE }).map((_, i) => (
          <div
            key={i}
            className="progress-bar-segment"
            id={ExerciseResultID[progress[i]]}
            style={{
              width: `${segWidth}px`,
              minWidth: `${segWidth}px`,
            }}
          >
          </div>
        ))}
      </div>
      <span id="progress-label">{`${NUM_EXERCISES_DONE}/${NUM_EXERCISES_PER_LESSON}`}</span>
    </div>
  );
}
