import { useReducer } from "react";
import type { QuestionFeedback } from "@nas-planetek/components";
import { QuestionType, type CountryGuessQuestion, type HistoryEra, type HistoryFeedback, type HistoryMapSliceId, type HistoryQuestion, type HistorySource, type LngLat, type Question } from "@/api/types";
import type { EuropeMapDisplay } from "@nas-planetek/components";
import { gameText } from "./gameText";

export const HISTORY_MODE = {
  id: 4,
  kind: "history",
  name: gameText.history.name,
  description: gameText.history.description,
  icon: gameText.history.icon,
  image: gameText.history.image,
  display: { hideModernPolitics: true },
} as const;

export const GAME_MODES = [
  {
    id: 1,
    kind: "map",
    ...gameText.modes.capitalCities,
    type: QuestionType.CITIES,
    display: { country: true },
  },
  {
    id: 2,
    kind: "map",
    ...gameText.modes.countriesAndRegions,
    type: QuestionType.COUNTRIES,
    display: { city: true },
  },
  {
    id: 3,
    kind: "countryGuess",
    ...gameText.modes.guessCountry,
    display: {},
  },
  HISTORY_MODE,
  {
    id: 5,
    kind: "map",
    ...gameText.modes.culturalLandmarks,
    type: QuestionType.LANDMARKS,
    display: { country: true, city: true, lockNavigation: true },
  },
  {
    id: 6,
    kind: "map",
    ...gameText.modes.usa,
    type: QuestionType.USA,
    display: { country: true, city: true, region: "usa" },
  },
] satisfies ({
  id: number;
  name: string;
  description: string;
  icon: string;
  image: string;
  display: EuropeMapDisplay;
} & ({ kind: "map"; type: QuestionType } | { kind: "countryGuess" | "history" }))[];

export type GameMode = (typeof GAME_MODES)[number];
export type GamePhase = "ready" | "selecting" | "started" | "paused" | "completed";

export type QuestionResult = {
  prompt: string;
  submittedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  pointsEarned: number;
  quality: 'good' | 'medium' | 'bad';
  distanceKm?: number;
  /** Shown when the player reopens the answer after the round. */
  review?: {
    place: string;
    explanation: string;
    significance: string;
    sources: HistorySource[];
  };
};

export type GameData = {
  phase: GamePhase;
  activeMode: GameMode | null;
  questions: (Question | CountryGuessQuestion | HistoryQuestion)[];
  points: number;
  correctAnswers: number;
  questionResults: QuestionResult[];
  answerFeedbacks: QuestionFeedback[];
  selectedAnswer: string | null;
  selectedCoordinates: LngLat | null;
  selectedHistoryOptions: string[];
  historyFeedback: HistoryFeedback | null;
  /** Dated slice the history map currently shows. */
  historySlice: HistoryMapSliceId | null;
  historyHighlightIds: string[];
  questionIndex: number;
  loadingModeId: number | null;
  error: string | null;
  elapsedMs: number;
  countryGuessGameId: string | null;
  historyEra: HistoryEra | null;
};

export type GameAction =
  | { type: "reset"; phase: GamePhase }
  | { type: "phase"; phase: GamePhase }
  | { type: "error"; message: string | null }
  | { type: "loading"; modeId: number | null }
  | { type: "modeLoaded"; mode: GameMode; questions: GameData["questions"]; countryGuessGameId?: string; historyEra?: HistoryEra }
  | { type: "selectAnswer"; coordinates: LngLat; answer: string }
  | { type: "toggleHistoryOption"; optionId: string }
  | { type: "selectHistoryOption"; optionId: string }
  | { type: "historySlice"; slice: HistoryMapSliceId }
  | {
      type: "submitAnswer";
      result: QuestionResult;
      feedback: QuestionFeedback;
      historyFeedback?: HistoryFeedback;
    }
  | { type: "wrongGuess"; answer: string }
  | { type: "tick"; milliseconds: number }
  | {
      type: "countryGuessFinished";
      hits: number;
      score: number;
      elapsedMs: number;
      questionResults: QuestionResult[];
    }
  | { type: "nextQuestion" };

export const initialGameData = (phase: GamePhase = "ready"): GameData => ({
  phase,
  activeMode: null,
  questions: [],
  points: 0,
  correctAnswers: 0,
  questionResults: [],
  answerFeedbacks: [],
  selectedAnswer: null,
  selectedCoordinates: null,
  selectedHistoryOptions: [],
  historyFeedback: null,
  historySlice: null,
  historyHighlightIds: [],
  questionIndex: 0,
  loadingModeId: null,
  error: null,
  elapsedMs: 0,
  countryGuessGameId: null,
  historyEra: null,
});

export const gameReducer = (state: GameData, action: GameAction): GameData => {
  switch (action.type) {
    case "reset":
      return initialGameData(action.phase);
    case "phase":
      if (action.phase === "completed" && state.activeMode?.kind === "history") {
        return {
          ...state,
          phase: action.phase,
          selectedCoordinates: null,
          selectedAnswer: null,
          selectedHistoryOptions: [],
          historyFeedback: null,
          historyHighlightIds: [],
        };
      }
      return { ...state, phase: action.phase };
    case "error":
      return { ...state, error: action.message };
    case "loading":
      return { ...state, loadingModeId: action.modeId };
    case "modeLoaded":
      return {
        ...state,
        phase: "started",
        activeMode: action.mode,
        questions: action.questions,
        countryGuessGameId: action.countryGuessGameId ?? null,
        historyEra: action.historyEra ?? null,
      };
    case "selectAnswer":
      return {
        ...state,
        selectedCoordinates: action.coordinates,
        selectedAnswer: action.answer,
      };
    case "toggleHistoryOption":
      return {
        ...state,
        selectedHistoryOptions: state.selectedHistoryOptions.includes(action.optionId)
          ? state.selectedHistoryOptions.filter((id) => id !== action.optionId)
          : [...state.selectedHistoryOptions, action.optionId],
      };
    case "selectHistoryOption":
      return { ...state, selectedHistoryOptions: [action.optionId] };
    case "historySlice":
      return { ...state, historySlice: action.slice };
    case "submitAnswer":
      return {
        ...state,
        questionResults: [...state.questionResults, action.result],
        answerFeedbacks: [...state.answerFeedbacks, action.feedback],
        historyFeedback: action.historyFeedback ?? null,
        historySlice: action.historyFeedback?.reveal.slice ?? state.historySlice,
        historyHighlightIds: action.historyFeedback?.reveal.highlightIds ?? [],
        points: state.points + action.result.pointsEarned,
        correctAnswers:
          state.correctAnswers + Number(action.result.isCorrect),
      };
    case "wrongGuess":
      return { ...state, selectedAnswer: action.answer };
    case "tick":
      return { ...state, elapsedMs: state.elapsedMs + action.milliseconds };
    case "countryGuessFinished":
      return {
        ...state,
        phase: "completed",
        points: action.score,
        correctAnswers: action.hits,
        elapsedMs: action.elapsedMs,
        questionResults: action.questionResults,
      };
    case "nextQuestion":
      return {
        ...state,
        questionIndex: state.questionIndex + 1,
        selectedAnswer: null,
        selectedCoordinates: null,
        selectedHistoryOptions: [],
        historyFeedback: null,
        historyHighlightIds: [],
      };
  }
};

export function useGame() {
  return useReducer(gameReducer, initialGameData());
}
