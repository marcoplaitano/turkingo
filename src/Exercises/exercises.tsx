import { randomItem, randomItemNotSentence, randomSentence, shuffle, type LanguageItemData } from "../globals";


export interface ExerciseConf_Translation {
  question: string;
  answer: string;
  toTurkish: boolean;
}

export interface ExerciseConf_FillBlanks {
  question: string;
  answer: string;
  words: string[];
  blankIndices: number[];
  options: string[];
}

export interface ExerciseConf_MatchPairs {
  leftWords: string[];
  rightWords: string[];
  correct: Record<string, string>;
}

export interface ExerciseConf_MatchTranslation {
  question: string;
  answer: string;
  toTurkish: boolean;
  options: string[];
}

export interface ExerciseConf_ReorderSentence {
  question: string;
  answer: string;
  words: string[];
  shuffledWords: string[];
}

export function createTranslationExercise(inputData: LanguageItemData[]): ExerciseConf_Translation {
  const item = randomItem(inputData);
  const toTurkish = Math.random() > 0.5;
  const question = toTurkish ? item.getLanguageEN() : item.getLanguageTR();
  const answer = item.getTranslation(question).trim().toLowerCase();
  return {
    question,
    answer,
    toTurkish
  };
}

export function createFillBlanksExercise(inputData: LanguageItemData[]): ExerciseConf_FillBlanks {
  const item = randomSentence(inputData);
  const question = item.getLanguageEN();
  const answer = item.getLanguageTR();
  const words = answer.split(" ");
  const maxBlanks = Math.max(1, Math.min(2, words.length - 1));
  const numBlanks = Math.min(Math.floor(Math.random() * 2) + 1, maxBlanks);
  const blankIndices: number[] = [];

  while (blankIndices.length < numBlanks) {
    const idx = Math.floor(Math.random() * words.length);
    if (!blankIndices.includes(idx)) blankIndices.push(idx);
  }
  blankIndices.sort((a, b) => a - b);

  const correctGuesses = blankIndices.map((index) => words[index]);
  const wrongGuesses = shuffle(inputData)
    .filter((item) => item.getType() === "word")
    .filter((item) => item.getLanguageTR() !== answer)
    .slice(0, 3)
    .map((item) => item.getLanguageTR());

  return {
    question,
    answer,
    words,
    blankIndices,
    options: shuffle([...correctGuesses, ...wrongGuesses]),
  };
}

export function createMatchPairsExercise(inputData: LanguageItemData[]): ExerciseConf_MatchPairs {
  const s = shuffle([...inputData]).filter((i) => i.getType() !== "sentence").slice(0, 4);
  const leftWords = s.map((i) => i.getLanguageTR());
  const rightWords = shuffle(s.map((i) => i.getLanguageEN()));
  const correct: Record<string, string> = {};
  s.forEach((i) => { correct[i.getLanguageTR()] = i.getLanguageEN(); });
  return {
    leftWords,
    rightWords,
    correct
  };
}

export function createMatchTranslationExercise(inputData: LanguageItemData[]): ExerciseConf_MatchTranslation {
  const item = randomItemNotSentence(inputData);
  const toTurkish = Math.random() > 0.5;
  const question = toTurkish ? item.getLanguageEN() : item.getLanguageTR();
  const answer = item.getTranslation(question);
  const wrongGuesses = shuffle(inputData)
    .filter((i) => i.getType() !== "sentence")
    .filter((i) => i !== item)
    .slice(0, 3)
    .map((i) => (toTurkish ? i.getLanguageTR() : i.getLanguageEN()));

  return {
    question,
    answer,
    toTurkish,
    options: shuffle([answer, ...wrongGuesses]),
  };
}

export function createReorderSentenceExercise(inputData: LanguageItemData[]): ExerciseConf_ReorderSentence {
  const item = randomSentence(inputData);
  const question = item.getLanguageEN();
  const answer = item.getLanguageTR();
  const words = answer.split(" ");
  const shuffledWords = shuffle(words);
  return {
    question,
    answer,
    words,
    shuffledWords,
  };
}



const creators = {
  translation: createTranslationExercise,
  matchPairs: createMatchPairsExercise,
  matchTranslation: createMatchTranslationExercise,
  fillBlanks: createFillBlanksExercise,
  reorderSentence: createReorderSentenceExercise,
} as const;

export type ExerciseType = keyof typeof creators;

// { type: "translation"; data: TranslationExercise } | { type: "fillBlanks"; data: ... } | ...
export type SavedExercise = {
  [K in ExerciseType]: { type: K; data: ReturnType<(typeof creators)[K]> };
}[ExerciseType];

export function createRandomExercise(inputData: LanguageItemData[]): SavedExercise {
  const types = Object.keys(creators) as ExerciseType[];
  const type = types[Math.floor(Math.random() * types.length)];
  return { type, data: creators[type](inputData) } as SavedExercise;
}
