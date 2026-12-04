import '../style/PageExercise.css'

import { useState, useEffect } from "react";
import { getStreak, increaseStreakFreezes, LanguageItemData, NUM_EXERCISES_PER_LESSON, updateStreak } from "../globals.tsx";
import { ExerciseResult } from "../globals.tsx";
import { useToast } from "../Elements/Toast.tsx";

import ExerciseTranslation from '../Exercises/ExerciseTranslation.tsx';
import ExerciseMatchPairs from '../Exercises/ExerciseMatchPairs.tsx';
import ExerciseMatchTranslation from '../Exercises/ExerciseMatchTranslation.tsx';
import ExerciseFillBlanks from '../Exercises/ExerciseFillBlanks.tsx';
import ExerciseReorderSentence from '../Exercises/ExerciseReorderSentence.tsx';
import ButtonNext from '../Elements/ButtonNext.tsx';
import ButtonInfo from '../Elements/ButtonInfo.tsx';
import ButtonSkip from '../Elements/ButtonSkip.tsx';
import ProgressBar from '../Elements/ProgressBar.tsx';
import EndOfLesson from '../Elements/EndOfLesson.tsx';
import ErrorComponent from '../Elements/ErrorComponent.tsx';
import { createRandomExercise, type SavedExercise } from '../Exercises/exercises.tsx';

interface PropsPageExercise {
  setStreakTitle: (streakNum: number) => void;
  data: LanguageItemData[];
}

export default function PageExercise({ setStreakTitle, data }: PropsPageExercise) {
  const toast = useToast();
  const [result, setResult] = useState<ExerciseResult | null>(null);
  const [skipped, setSkipped] = useState<boolean>(false);
  const [exerciseInfo, setExerciseInfo] = useState<string>("");
  const [progress, setProgress] = useState<ExerciseResult | null>(null);
  const [exerciseNum, setExerciseNum] = useState<number>(0);
  const [numExercisesCorrect, setNumExercisesCorrect] = useState<number>(0);
  const [numExercisesSkipped, setNumExercisesSkipped] = useState<number>(0);
  const [lessonEnded, setLessonEnded] = useState<boolean>(false);
  const [exercisesFailed, _] = useState<SavedExercise[]>([]);

  // One saved exercise of any type; created lazily, once
  const [saved, setSaved] = useState<SavedExercise | null>(
    () => (data.length > 0 ? createRandomExercise(data) : null)
  );

  useEffect(() => {
    if (exerciseNum === NUM_EXERCISES_PER_LESSON) {
      if (numExercisesCorrect / NUM_EXERCISES_PER_LESSON >= 0.7) {
        increaseStreakFreezes();
      }
      if (numExercisesSkipped < NUM_EXERCISES_PER_LESSON) {
        const updated = updateStreak();
        if (updated) {
          const newStreakNum = getStreak();
          setStreakTitle(newStreakNum);
          toast(`Streak increased to 🔥${newStreakNum} days!`, "streak");
        }
      }
      setLessonEnded(true);
    }
  }, [exerciseNum]);

  useEffect(() => {
    if (lessonEnded === false) {
      setExerciseNum(0);
      setNumExercisesCorrect(0);
      setNumExercisesSkipped(0);
      setLessonEnded(false);
    }
  }, [lessonEnded]);

  function skipExercise() {
    setSkipped(true);
    setNumExercisesSkipped((k) => k + 1);
    setResult(ExerciseResult.SKIPPED);
  }

  function nextExercise() {
    setSkipped(false);
    setProgress(result);
    setResult(null);
    setExerciseNum((k) => k + 1);
    if (result === ExerciseResult.CORRECT)
      setNumExercisesCorrect((k) => k + 1);
    else if (result === ExerciseResult.FAILED && saved)
      exercisesFailed.push(saved);
    setSaved(createRandomExercise(data));
  }

  if (data.length === 0) {
    return (
      <ErrorComponent message="No input data!" details="Either the database is empty or it failed to load." />
    );
  }

  else if (lessonEnded) {
    return (
      <main>
        <div className="app">
          <EndOfLesson onDone={setLessonEnded} />
        </div>
      </main>
    );
  }

  // Common input data for every type of exercise.
  const common = { onCheck: setResult, setInfo: setExerciseInfo, skipped };

  function renderExercise(s: SavedExercise) {
    switch (s.type) {
      case "translation": return <ExerciseTranslation key={exerciseNum} exerciseConf={s.data} {...common} />;
      case "matchPairs": return <ExerciseMatchPairs key={exerciseNum} exerciseConf={s.data} {...common} />;
      case "matchTranslation": return <ExerciseMatchTranslation key={exerciseNum} exerciseConf={s.data} {...common} />;
      case "fillBlanks": return <ExerciseFillBlanks key={exerciseNum} exerciseConf={s.data} {...common} />;
      case "reorderSentence": return <ExerciseReorderSentence key={exerciseNum} exerciseConf={s.data} {...common} />;
    }
  }

  return (
    <>
      <main>
        <div className="app">
          {data && data.length > 0 && saved && renderExercise(saved)}
          {result !== null && <ButtonNext status={result} onNext={nextExercise} />}
        </div>
      </main>

      <div id="bottom-menu-container">
        <div id="progress-and-skip-container">
          <ButtonInfo enabled={result === null} infoText={exerciseInfo} />
          <ProgressBar exerciseNum={exerciseNum} status={progress} />
          <ButtonSkip enabled={result === null} onSkip={skipExercise} />
        </div>
      </div>
    </>
  );
}
