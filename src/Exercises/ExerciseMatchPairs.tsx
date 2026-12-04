import '../style/Exercise.css'

import { useState, useEffect } from "react";
import { ExerciseResult } from '../globals';
import type { ExerciseConf_MatchPairs } from './exercises';

interface PropsExerciseMatchPairs {
  exerciseConf: ExerciseConf_MatchPairs;
  onCheck: (result: ExerciseResult) => void;
  setInfo: (info: string) => void;
  skipped: boolean;
}

type Side = "left" | "right";

interface Selection { word: string; side: Side }

export default function MatchPairsExercise({ exerciseConf, onCheck, setInfo, skipped }: PropsExerciseMatchPairs) {
  useEffect(() => {
    setInfo("Match the pairs");
  }, [setInfo]);

  // Disable input and buttons if skipped
  useEffect(() => {
    const buttons = document.querySelectorAll(".btn-match") as NodeListOf<HTMLButtonElement>;
    buttons.forEach((btn) => {
      btn.disabled = skipped;
    });
  }, [skipped]);

  const [pairs, setPairs] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<Selection | null>(null);
  const [disabled, setDisabled] = useState<Set<string>>(new Set());
  const [correctSet, setCorrectSet] = useState<Set<string>>(new Set());
  const [wrongSet, setWrongSet] = useState<Set<string>>(new Set());
  const [done, setDone] = useState(false);

  const handleClick = (word: string, side: Side) => {
    if (done || disabled.has(word)) return;

    if (!selected || selected.side === side) {
      setSelected({ word, side });
      return;
    }

    const left = side === "left" ? word : selected.word;
    const right = side === "right" ? word : selected.word;

    const newPairs = { ...pairs };
    // Remove any existing mapping to this right word
    Object.keys(newPairs).forEach((k) => { if (newPairs[k] === right) delete newPairs[k]; });
    newPairs[left] = right;
    setPairs(newPairs);
    setSelected(null);

    const newCorrect = new Set<string>();
    const newWrong = new Set<string>();
    const newDisabled = new Set<string>(disabled);
    let correctCount = 0;

    for (const [l, r] of Object.entries(newPairs)) {
      const isCorrect = exerciseConf.correct[l] === r;
      if (isCorrect) {
        newCorrect.add(l);
        newCorrect.add(r);
        newDisabled.add(l);
        newDisabled.add(r);
        correctCount++;
      } else {
        newWrong.add(l);
        newWrong.add(r);
      }
    }

    setCorrectSet(newCorrect);
    setWrongSet(newWrong);
    setDisabled(newDisabled);

    if (correctCount === exerciseConf.leftWords.length) {
      setDone(true);
      onCheck(ExerciseResult.CORRECT);
    }
  };

  const btnClass = (word: string, side: Side) => {
    let cls = "btn-match";
    if (selected?.word === word && selected?.side === side) cls += " selected";
    if (correctSet.has(word)) cls += " correct";
    else if (wrongSet.has(word)) cls += " wrong";
    return cls;
  };

  return (
    <div className="exercise-container">
      <h2 className="exercise-title">Match the pairs</h2>
      <div className="exercise-answers">
        <div className='pairs-grid'>
          <div className="match-col">
            {exerciseConf.leftWords.map((word: string) => (
              <button
                key={word}
                className={btnClass(word, "left")}
                disabled={disabled.has(word)}
                onClick={() => handleClick(word, "left")}
              >
                {word}
              </button>
            ))}
          </div>
          <div className="match-col">
            {exerciseConf.rightWords.map((word: string) => (
              <button
                key={word}
                className={btnClass(word, "right")}
                disabled={disabled.has(word)}
                onClick={() => handleClick(word, "right")}
              >
                {word}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
