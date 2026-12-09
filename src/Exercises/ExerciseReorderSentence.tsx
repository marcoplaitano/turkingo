import { useEffect, useState } from "react";
import { ExerciseResult, BLANK_STR } from "../globals";
import type { ExerciseConf_ReorderSentence } from "./exercises";

interface PropsExerciseReorderSentence {
  exerciseConf: ExerciseConf_ReorderSentence;
  onCheck: (result: ExerciseResult) => void;
  setInfo: (info: string) => void;
  skipped: boolean;
}


export default function ExerciseReorderSentence({ exerciseConf, onCheck, setInfo, skipped }: PropsExerciseReorderSentence) {
  useEffect(() => {
    setInfo("Reorder the sentence");
  }, [setInfo]);

  const [blanks, setBlanks] = useState<string[]>(
    Array(exerciseConf.words.length).fill(BLANK_STR)
  );
  const [disabledWords, setDisabledWords] = useState<Set<string>>(new Set());
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const filledCount = blanks.filter((word) => word !== BLANK_STR).length;
  const disabled = skipped || checked;
  const answerRevealed = (checked && isCorrect === false) || skipped;

  const handleAddWord = (word: string) => {
    if (disabled || disabledWords.has(word)) return;
    const firstBlankIndex = blanks.findIndex((word) => word === BLANK_STR);
    if (firstBlankIndex === -1) return;

    const nextBlanks = [...blanks];
    nextBlanks[firstBlankIndex] = word;
    setBlanks(nextBlanks);
    setDisabledWords((current) => new Set(current).add(word));
  };

  const handleDelete = () => {
    if (disabled || filledCount === 0) return;
    const firstBlankIndex = blanks.findIndex((word) => word === BLANK_STR);
    const lastFilledIndex = firstBlankIndex === -1 ? blanks.length - 1 : firstBlankIndex - 1;
    if (lastFilledIndex < 0) return;

    const removedWord = blanks[lastFilledIndex];
    const nextBlanks = [...blanks];
    nextBlanks[lastFilledIndex] = BLANK_STR;
    setBlanks(nextBlanks);
    setDisabledWords((current) => {
      const nextSet = new Set(current);
      nextSet.delete(removedWord);
      return nextSet;
    });
  };

  const handleCheck = () => {
    if (disabled || filledCount !== blanks.length) return;
    const result = blanks.join(" ") === exerciseConf.answer;
    setChecked(true);
    setIsCorrect(result);
    onCheck(result ? ExerciseResult.CORRECT : ExerciseResult.FAILED);
  };

  return (
    <div className="exercise-container">
      <h2 className="exercise-title">Reorder the sentence</h2>
      <p className="exercise-question">{exerciseConf.question}</p>

      {answerRevealed
        && (
          <p className="exercise-feedback" id="exercise-feedback-reorder">{exerciseConf.answer}</p>
        )
        || (
          <p className="exercise-hint">{blanks.join(" ")}</p>
        )}

      <div className="exercise-answers flexed" id="exercise-answers-reorder">
        {exerciseConf.shuffledWords.map((word, index) => (
          <button
            key={`${word}-${index}`}
            type="button"
            disabled={disabled || disabledWords.has(word)}
            onClick={() => handleAddWord(word)}
          >
            {word}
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
          disabled={disabled || filledCount !== blanks.length}
          onClick={handleCheck}
        >
          Check
        </button>
      </div>
    </div>
  );
}
