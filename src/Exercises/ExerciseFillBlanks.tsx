import { useEffect, useState } from "react";
import { ExerciseResult, BLANK_STR } from "../globals";
import type { ExerciseConf_FillBlanks } from "./exercises";

interface PropsExerciseFillBlanks {
  exerciseConf: ExerciseConf_FillBlanks;
  onCheck: (result: ExerciseResult) => void;
  setInfo: (info: string) => void;
  skipped: boolean;
}

export default function ExerciseFillBlanks({ exerciseConf, onCheck, setInfo, skipped }: PropsExerciseFillBlanks) {
  useEffect(() => {
    setInfo("Fill in the blanks");
  }, [setInfo]);

  const [displayWords, setDisplayWords] = useState<string[]>(
    exerciseConf.words.map((word, index) => (exerciseConf.blankIndices.includes(index) ? BLANK_STR : word))
  );
  const [filledCount, setFilledCount] = useState(0);
  const [disabledWords, setDisabledWords] = useState<Set<string>>(new Set());
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const blanksRemaining = exerciseConf.blankIndices.length - filledCount;
  const disabled = skipped || checked;
  const answerRevealed = (checked && isCorrect === false) || skipped;

  const handleOptionClick = (word: string) => {
    if (disabled || disabledWords.has(word) || blanksRemaining === 0) return;

    const nextBlankIndex = displayWords.findIndex((w) => w === BLANK_STR);
    if (nextBlankIndex === -1) return;

    const nextDisplayWords = [...displayWords];
    nextDisplayWords[nextBlankIndex] = word;
    setDisplayWords(nextDisplayWords);
    setFilledCount((count) => count + 1);
    setDisabledWords((set) => new Set(set).add(word));
  };

  const handleDelete = () => {
    if (disabled || filledCount === 0) return;

    const filledBlankIndex = exerciseConf.blankIndices[filledCount - 1];
    const removedWord = displayWords[filledBlankIndex];
    const nextDisplayWords = [...displayWords];
    nextDisplayWords[filledBlankIndex] = BLANK_STR;
    setDisplayWords(nextDisplayWords);
    setFilledCount((count) => count - 1);
    setDisabledWords((set) => {
      const updated = new Set(set);
      updated.delete(removedWord);
      return updated;
    });
  };

  const handleCheck = () => {
    if (disabled || filledCount !== exerciseConf.blankIndices.length) return;
    const result = displayWords.join(" ") === exerciseConf.answer;
    setChecked(true);
    setIsCorrect(result);
    onCheck(result ? ExerciseResult.CORRECT : ExerciseResult.FAILED);
  };

  return (
    <div className="exercise-container">
      <h2 className="exercise-title">Fill in the blanks</h2>
      <p className="exercise-question">{exerciseConf.question}</p>

      {(answerRevealed)
        && (
          <p className="exercise-feedback" id="exercise-feedback-fillBlanks">{exerciseConf.answer}</p>
        )
        || (
          <p className="exercise-hint">
            {displayWords.join(" ")}
          </p>
        )}

      <div className="exercise-answers flexed" id="exercise-answers-fillBlanks">
        {exerciseConf.options.map((option) => (
          <button
            key={option}
            type="button"
            disabled={disabled || disabledWords.has(option) || blanksRemaining === 0}
            onClick={() => handleOptionClick(option)}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="exercise-buttons">
        <button
          type="button"
          className="btn btn-delete"
          disabled={disabled || filledCount === 0}
          onClick={handleDelete}
        >
          Delete
        </button>
        <button
          type="button"
          className="btn btn-check"
          disabled={disabled || filledCount !== exerciseConf.blankIndices.length}
          onClick={handleCheck}
        >
          Check
        </button>
      </div>
    </div>
  );
}
