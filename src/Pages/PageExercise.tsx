import '../style/PageExercise.css'

import { useState, useEffect } from "react";
import { LanguageItemData, NUM_EXERCISES_PER_LESSON } from "../globals.tsx";
import { ExerciseResult } from "../globals.tsx";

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
import Loader from '../Elements/Loader.tsx';
import { DBStreak } from '../database/streak.ts';
import { DBProfile } from '../database/profile.ts';

interface PropsPageExercise {
  numFreezes: number | null;
  streakFrozen: boolean | null;
  setStreakNum: (streakNum: number) => void;
  setFreezesNum: (freezesNum: number) => void;
  setStreakFrozen: (frozen: boolean) => void;
  userXP: number;
  setUserXP: (xp: number) => void;
  userLevel: number;
  setUserLevel: (level: number) => void;
  data: LanguageItemData[];
}

export default function PageExercise({ numFreezes, streakFrozen, setStreakNum, setFreezesNum, setStreakFrozen, userXP, setUserXP, userLevel, setUserLevel, data }: PropsPageExercise) {
  const [result, setResult] = useState<ExerciseResult | null>(null);
  const [skipped, setSkipped] = useState<boolean>(false);
  const [exerciseInfo, setExerciseInfo] = useState<string>("");
  const [progress, setProgress] = useState<ExerciseResult | null>(null);
  const [exerciseNum, setExerciseNum] = useState<number>(0);
  const [numExercisesCorrect, setNumExercisesCorrect] = useState<number>(0);
  const [lessonEnded, setLessonEnded] = useState<boolean>(false);
  // Save input configuration of all failed exercises, so they can be repeated at the end of the lesson,
  // as part of the mistakes review.
  const [exercisesFailed, setExercisesFailed] = useState<SavedExercise[]>([]);
  // null = normal phase. Array = review phase, holding the exercises still to come
  // (the one currently on screen is "saved", not in the queue).
  const [reviewQueue, setReviewQueue] = useState<SavedExercise[] | null>(null);
  // Milestones to show in the EndOfLesson screen.
  const [perfectLesson, setPerfectLesson] = useState(false);
  const [reachedNewLevel, setReachedNewLevel] = useState(false);
  const [changedNumStreak, setChangedNumStreak] = useState(false);
  const [changedNumFreezes, setChangedNumFreezes] = useState(false);
  const [changedIsFrozen, setChangedIsFrozen] = useState(false);
  // State variable to show loader.
  const [updatingStreak, setUpdatingStreak] = useState(false);

  // Create a random exercise to display.
  const [saved, setSaved] = useState<SavedExercise | null>(
    () => (data.length > 0 ? createRandomExercise(data) : null)
  );

  async function handleStreakAfterLesson() {
    setUpdatingStreak(true);
    // Handle streak number.
    if (numExercisesCorrect > 0) {
      const newStreakNum = await DBStreak.updateStreak();
      if (newStreakNum !== null) {
        setStreakNum(newStreakNum);
        setChangedNumStreak(true);
        if (streakFrozen) {
          setStreakFrozen(false);
          setChangedIsFrozen(true);
        }
      }
    }
    // Handle XP and level.
    const newLevel = await DBProfile.setUserXP(userXP + numExercisesCorrect * 10);
    setUserXP(userXP + numExercisesCorrect * 10);
    if (newLevel > userLevel) {
      setUserLevel(newLevel);
      setReachedNewLevel(true);
    }
    setUpdatingStreak(false);
  }

  async function nextExercise() {
    setSkipped(false);
    setProgress(result);
    setResult(null);

    // Normal lesson phase.
    if (reviewQueue === null) {
      setExerciseNum((k) => k + 1);

      // Save number of correct exercises.
      if (result === ExerciseResult.CORRECT)
        setNumExercisesCorrect((k) => k + 1);

      // If current exercise has been failed, add it to the array.
      const failedNow = result === ExerciseResult.FAILED && saved
        ? [...exercisesFailed, saved]
        : exercisesFailed;
      setExercisesFailed(failedNow);

      // Lesson still going on.
      if (exerciseNum + 1 < NUM_EXERCISES_PER_LESSON) {
        setSaved(createRandomExercise(data));
        return;
      }
      // Lesson ended without mistakes.
      else if (failedNow.length === 0) {
        if (numExercisesCorrect >= NUM_EXERCISES_PER_LESSON - 1) {
          setPerfectLesson(true);
          // Reward a perfect lesson with a new streak freeze.
          const newNumFreezes = await DBStreak.increaseStreakFreezes();
          if (numFreezes && numFreezes < newNumFreezes) {
            setFreezesNum(newNumFreezes);
            setChangedNumFreezes(true);
          }
        }
        await handleStreakAfterLesson();
        // Go to next one.
        setLessonEnded(true);
      }
      // Lesson ended with some mistakes.
      else {
        // Start the mistake review: show the first failed one, queue the rest.
        setSaved(failedNow[0]);
        setReviewQueue(failedNow.slice(1));
      }
    }
    // Mistakes review phase.
    else {
      // Each failed exercise is shown once, failures are not re-queued
      if (reviewQueue.length > 0) {
        setSaved(reviewQueue[0]);
        setReviewQueue(reviewQueue.slice(1));
      }
      // Mistakes review also ended.
      else {
        await handleStreakAfterLesson();
        // Go to next lesson.
        setLessonEnded(true);
      }
    }
  }

  useEffect(() => {
    // Reset data for next lesson.
    if (lessonEnded === false) {
      setExerciseNum(0);
      setNumExercisesCorrect(0);
      setExercisesFailed([]);
      setReviewQueue(null);
      setPerfectLesson(false);
      setReachedNewLevel(false);
      setChangedNumStreak(false);
      setChangedIsFrozen(false);
      setChangedNumFreezes(false);
      setLessonEnded(false);
      setSaved(data.length > 0 ? createRandomExercise(data) : null);
    }
  }, [lessonEnded]);

  function skipExercise() {
    setSkipped(true);
    setResult(ExerciseResult.SKIPPED);
  }

  if (data.length === 0) {
    return (
      <ErrorComponent message="No input data!" details="Either the database is empty or it failed to load." />
    );
  }

  else if (updatingStreak) {
    return <Loader text="Checking the scores..." />
  }

  else if (lessonEnded) {
    return (
      <main>
        <EndOfLesson
          perfectLesson={perfectLesson}
          reachedNewLevel={reachedNewLevel}
          changedStreakNum={changedNumStreak}
          changedNumFreezes={changedNumFreezes}
          changedStreakFrozen={changedIsFrozen}
          onDone={setLessonEnded}
        />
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
      <main style={{ display: "flex" }}>
        <div id="exercise-outer-container">
          {data && data.length > 0 && saved && renderExercise(saved)}
          <div id="btn-next-container">
            {result !== null && <ButtonNext status={result} onNext={nextExercise} />}
          </div>
        </div>
      </main>

      <div id="bottom-menu-container">
        <div id="progress-and-skip-container">
          <ButtonInfo enabled={result === null} infoText={exerciseInfo} />
          {reviewQueue === null
            && <ProgressBar exerciseNum={exerciseNum} status={progress} />
            || <p style={{ width: "100%", textAlign: "center" }}>Review your mistakes</p>
          }
          <ButtonSkip enabled={result === null} onSkip={skipExercise} />
        </div>
      </div>
    </>
  );
}
