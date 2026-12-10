import '../style/ButtonNext.css'

import { ExerciseResult, ExerciseResultID } from '../globals';

interface PropsButtonNext {
  status: ExerciseResult;
  onNext?: () => void;                // Called to get to next exercise.
  onDone?: (value: boolean) => void;  // Called to move to next lesson.
}

export default function ButtonNext({ status, onNext, onDone }: PropsButtonNext) {
  return (
    <button
      className="btn btn-next"
      id={ExerciseResultID[status]}
      onClick={() => {
        onNext?.();
        onDone?.(false);
      }}
    >
      Next
    </button>
  );
}
