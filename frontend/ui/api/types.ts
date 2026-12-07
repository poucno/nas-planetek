import type {
  Feature,
  FeatureCollection,
  GeoJsonProperties,
  Geometry,
  Position,
} from 'geojson';

export interface LngLat {
  lng: number;
  lat: number;
}

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegistrationData extends LoginData {
  username: string;
}

export interface LeaderboardEntry {
  name: string;
  score: number;
  rank: number;
}

export interface Question {
  id: number;
  prompt: string;
  hint: string;
  fact: string;
  locationName?: string;
}

export interface CheckQuestionAnswer {
  questionId: number;
  answer: LngLat;
}

export interface QuestionAnswerFeedback {
  correctAnswer: LngLat;
  correctness: 'yes' | 'no' | 'partially';
  points: number;
  distanceKm: number;
}

export interface CountryGuessQuestion extends Question {
  mapCountries: string[];
}

export interface CountryGuessGame {
  id: string;
  questions: CountryGuessQuestion[];
}

export interface CountryGuessRound {
  gameId: string;
  questionId: number;
}

export interface CheckCountryGuess extends CountryGuessRound {
  answer: string;
}

export interface CountryGuessFeedback {
  isCorrect: boolean;
  // Strežnik ime razkrije šele, ko je država uganjena ali preskočena
  correctAnswer: string | null;
  finished: boolean;
}

export interface CountryGuessResult {
  hits: number;
  score: number;
  totalQuestions: number;
  elapsedMs: number;
  rounds: {
    questionId: number;
    correctAnswer: string;
    submittedAnswer: string | null;
    isCorrect: boolean;
  }[];
}

export enum QuestionType {
  COUNTRIES = 'countries',
  CITIES = 'cities',
  LANDMARKS = 'landmarks',
  USA = 'usa',
}

export type GeoJsonPosition = Position;
export type GeoJsonGeometry = Geometry;
export type GeoJsonFeature = Feature<Geometry, GeoJsonProperties>;
export type MapGeoData = FeatureCollection<Geometry, GeoJsonProperties>;

export type HistoryEra = 'ww1' | 'ww2';
export type HistoryOption = { id: string; label: string };
export type HistorySource = { title: string; url: string };

export type HistoryMapSliceId = '1914' | '1917' | '1921' | '1939' | '1941' | '1944';

/** Where the map opens for a question: the slice, an optional comparison slice and the view. */
export type HistoryMapView = {
  slice: HistoryMapSliceId;
  compareSlice?: HistoryMapSliceId;
  center: LngLat;
  zoom: number;
};

/** Markings the map adds once the answer is checked. */
export type HistoryMapReveal = {
  slice: HistoryMapSliceId;
  center: LngLat;
  zoom: number;
  highlightIds: string[];
};

export type HistoryMapSlice = {
  id: HistoryMapSliceId;
  date: string;
  caption: string;
  borderNote: string;
  borders: MapGeoData;
  overlays: MapGeoData;
};

export type HistoryQuestion = Pick<Question, 'id' | 'prompt' | 'hint'> & {
  period: string;
  map: HistoryMapView;
} & (
  | { kind: 'location' }
  | { kind: 'participants'; options: HistoryOption[] }
  | { kind: 'interpretation'; options: HistoryOption[]; evidence: string }
);

export type HistoryAnswer =
  | { kind: 'location'; coordinates: LngLat }
  | { kind: 'participants'; optionIds: string[] }
  | { kind: 'interpretation'; optionId: string };

export type HistoryFeedback = Pick<QuestionAnswerFeedback, 'points' | 'correctness'> & {
  answerLabel: string;
  explanation: string;
  significance: string;
  sources: HistorySource[];
  reveal: HistoryMapReveal;
} & (
  | { kind: 'location'; correctAnswer: LngLat; distanceKm: number }
  | { kind: 'participants'; correctAnswer: string[] }
  | { kind: 'interpretation'; correctAnswer: string }
);

export interface GameResultDetail {
  prompt: string;
  submittedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  pointsEarned: number;
  distanceKm?: number;
}

export interface SaveGameResultInput {
  gameModeId: number;
  era?: HistoryEra;
  score: number;
  maxScore: number;
  correctAnswers: number;
  totalQuestions: number;
  elapsedMs?: number;
  details?: GameResultDetail[];
}

export interface GameHistoryEntry {
  id: string;
  gameModeId: number;
  era: HistoryEra | null;
  score: number;
  maxScore: number;
  correctAnswers: number;
  totalQuestions: number;
  elapsedMs: number | null;
  details: GameResultDetail[] | null;
  playedAt: string;
}

export interface BestModeScore {
  gameModeId: number;
  bestScore: number;
  maxScore: number;
  gamesPlayed: number;
}

export interface ProfileStats {
  totalGames: number;
  totalScore: number;
  totalCorrectAnswers: number;
  totalQuestions: number;
  accuracyPercent: number;
  bestScores: BestModeScore[];
}

export interface UserProfile {
  user: AuthUser;
  stats: ProfileStats;
  history: GameHistoryEntry[];
}
