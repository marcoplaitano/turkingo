import { useEffect, useState } from "react";
import { ExerciseResult } from "../globals";
import type { ExerciseConf_MatchTranslation } from "./exercises";

interface PropsExerciseMatchTranslation {
  exerciseConf: ExerciseConf_MatchTranslation;
  onCheck: (result: ExerciseResult) => void;
  setInfo: (info: string) => void;
  skipped: boolean;
}

export default function ExerciseMatchTranslation({ exerciseConf, onCheck, setInfo, skipped }: PropsExerciseMatchTranslation) {
  useEffect(() => {
    setInfo("Match the translation");
  }, [setInfo]);

  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const disabled = skipped || isCorrect !== null;
  const showAnswer = isCorrect === false || skipped;

  const handleSelect = (option: string) => {
    if (disabled) return;
    const result = option === exerciseConf.answer;
    setSelectedOption(option);
    setIsCorrect(result);
    onCheck(result ? ExerciseResult.CORRECT : ExerciseResult.FAILED);
  };

  const getButtonClass = (option: string) => {
    let cls = "btn-guess";
    if (showAnswer && option === exerciseConf.answer) cls += " correct";
    if (isCorrect === false && option === selectedOption) cls += " wrong";
    return cls;
  };

  return (
    <div className="exercise-container">
      <h2 className="exercise-title">Match the translation</h2>
      <p className="exercise-question" lang={exerciseConf.toTurkish ? "en" : "tr"}>
        {exerciseConf.question}
      </p>
      <div className="exercise-answers">
        {exerciseConf.options.map((option) => (
          <button
            key={option}
            type="button"
            className={getButtonClass(option)}
            disabled={disabled}
            onClick={() => handleSelect(option)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSelect(option);
            }}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
