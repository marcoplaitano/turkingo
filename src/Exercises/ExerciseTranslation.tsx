import { useState, useRef, useEffect } from "react";
import { normalizeTurkish, levenshtein, ExerciseResult } from "../globals";
import type { ExerciseConf_Translation } from "./exercises";


interface PropsExerciseTranslation {
  exerciseConf: ExerciseConf_Translation;
  onCheck: (result: ExerciseResult) => void;
  setInfo: (info: string) => void;
  skipped: boolean;
}

export default function ExerciseTranslation({ exerciseConf, onCheck, setInfo, skipped }: PropsExerciseTranslation) {
  useEffect(() => {
    setInfo("Translate the phrase");
  }, [setInfo]);

  const [checked, setChecked] = useState(false);
  const [userInput, setUserInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Autofocus on input text field
  // useEffect(() => {
  //   inputRef.current?.focus();
  // }, []);

  // Disable input and buttons if skipped
  useEffect(() => {
    if (inputRef.current)
      inputRef.current.disabled = skipped;
  }, [skipped]);

  function check() {
    if (userInput.trim() === "" || checked)
      return;
    const norm = normalizeTurkish(userInput.trim().toLowerCase());
    const normAns = normalizeTurkish(exerciseConf.answer);
    const dist = levenshtein(norm, normAns);
    const isCorrect = dist === 0;
    const hasMinorTypo = dist > 0 && dist <= 1;
    setChecked(true);
    onCheck((isCorrect || hasMinorTypo) && ExerciseResult.CORRECT || ExerciseResult.FAILED);
  };

  return (
    <>
      <div className="exercise-container">
        <h2 className="exercise-title">Translate</h2>
        <p className="exercise-question">{exerciseConf.question}</p>
        <div className="exercise-answers">

          {((checked && (userInput.trim().toLowerCase() !== exerciseConf.answer)) || skipped)
            && (
              <p className="exercise-feedback">
                {exerciseConf.answer}
              </p>
            )
            || (
              <input
                type="text"
                ref={inputRef}
                className={`translation-input ${checked ? (normalizeTurkish(userInput.trim().toLowerCase()) === normalizeTurkish(exerciseConf.answer) || levenshtein(normalizeTurkish(userInput.trim().toLowerCase()), normalizeTurkish(exerciseConf.answer)) === 1 ? "input-correct" : "input-wrong") : ""}`}
                placeholder="Type..."
                lang={exerciseConf.toTurkish ? "tr" : "en"}
                value={userInput}
                disabled={checked}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") check(); }}
              />
            )
          }
        </div>
      </div>
      <div className="exercise-buttons" id="exercise-buttons-translation">
        {!checked && !skipped && (
          <button
            className="btn btn-check"
            disabled={userInput.trim() === ""}
            onClick={check}
          >
            Check
          </button>
        )}
      </div>
    </>
  );
}
