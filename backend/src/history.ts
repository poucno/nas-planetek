import type { HistoryQuestion } from "./db/schema.js";
import { distanceInKilometers, MAX_POINTS, type Correctness, type LngLat } from "./scoring.js";

export type HistorySource = { title: string; url: string };
type HistoryOption = { id: string; label: string };

/** Dated map slices the app renders next to a question. */
export const HISTORY_MAP_SLICE_IDS = ["1914", "1917", "1921", "1939", "1941", "1944"] as const;
export type HistoryMapSliceId = (typeof HISTORY_MAP_SLICE_IDS)[number];

export type HistoryMapView = {
  slice: HistoryMapSliceId;
  /** Second slice the student can switch to, used by interpretation questions. */
  compareSlice?: HistoryMapSliceId;
  center: LngLat;
  zoom: number;
};

/** Markings the map adds only after the answer is checked. */
export type HistoryMapReveal = {
  slice: HistoryMapSliceId;
  center: LngLat;
  zoom: number;
  highlightIds: string[];
};

export type HistoryQuestionData =
  | {
      kind: "location";
      coordinates: LngLat;
      fullRadiusKm: number;
      outerRadiusKm: number;
      reference: string;
      map: HistoryMapView;
    }
  | { kind: "participants"; options: HistoryOption[]; correctOptionIds: string[]; map: HistoryMapView }
  | {
      kind: "interpretation";
      options: HistoryOption[];
      correctOptionId: string;
      map: HistoryMapView;
      /** What the map shows, as text, for screen readers and for a missing map layer. */
      evidence: string;
      /** Slice highlighted after the answer, defaults to the slice the question opens with. */
      revealSlice?: HistoryMapSliceId;
      revealHighlightIds: string[];
    };

export type HistoryAnswer =
  | { kind: "location"; coordinates: LngLat }
  | { kind: "participants"; optionIds: string[] }
  | { kind: "interpretation"; optionId: string };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

export const isHistoryEra = (value: unknown) => value === "ww1" || value === "ww2";

const isCoordinate = (value: unknown, limit: number): value is number =>
  typeof value === "number" && Number.isFinite(value) && Math.abs(value) <= limit;

export const parseHistoryAnswer = (value: unknown): HistoryAnswer | null => {
  if (!isRecord(value)) return null;

  if (value.kind === "location" && isRecord(value.coordinates)) {
    const { lng, lat } = value.coordinates;
    if (isCoordinate(lng, 180) && isCoordinate(lat, 90)) {
      return { kind: "location", coordinates: { lng, lat } };
    }
  }

  if (value.kind === "participants" && Array.isArray(value.optionIds)) {
    const ids: unknown[] = value.optionIds;
    if (
      ids.length > 0 &&
      ids.every((id): id is string => typeof id === "string" && id.length > 0) &&
      new Set(ids).size === ids.length
    ) {
      return { kind: "participants", optionIds: ids };
    }
  }

  if (value.kind === "interpretation" && typeof value.optionId === "string" && value.optionId.length > 0) {
    return { kind: "interpretation", optionId: value.optionId };
  }

  return null;
};

export const pointsForBattleDistance = (distanceKm: number, fullRadiusKm: number, outerRadiusKm: number) => {
  if (distanceKm <= fullRadiusKm) return MAX_POINTS;
  if (distanceKm >= outerRadiusKm) return 0;
  const points = Math.round(MAX_POINTS * (outerRadiusKm - distanceKm) / (outerRadiusKm - fullRadiusKm));
  return Math.min(MAX_POINTS - 1, Math.max(1, points));
};

const correctnessForPoints = (points: number): Correctness =>
  points === MAX_POINTS ? "yes" : points > 0 ? "partially" : "no";

// Vsaka vrsta vprašanja dobi svoj delež, vrstni red ostane naključen, kot ga vrne poizvedba.
const QUESTIONS_PER_KIND = { location: 3, participants: 2, interpretation: 1 } as const;

/**
 * Sirok uvodni pogled za lokacijske naloge. Središče je namerno daleč od vseh
 * odgovorov, da klik na sredino zemljevida ne prinese točk in da mora dijak
 * kraj poiskati sam.
 */
export const HISTORY_LOCATION_VIEW = { center: { lat: 48.8, lng: 12.5 }, zoom: 3.9 };

/** Fisher-Yates; možnosti se premešajo ob vsakem krogu, da vrstni red ne izda rešitve. */
const shuffle = <T>(items: T[]): T[] => {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swap]] = [shuffled[swap], shuffled[index]];
  }
  return shuffled;
};

export const makeHistoryRound = (shuffledQuestions: HistoryQuestion[]) => {
  const remaining: Record<keyof typeof QUESTIONS_PER_KIND, number> = { ...QUESTIONS_PER_KIND };
  const round = shuffledQuestions.filter(({ data }) => {
    if (remaining[data.kind] === 0) return false;
    remaining[data.kind] -= 1;
    return true;
  });

  if (Object.values(remaining).some((count) => count > 0)) return [];

  return round.map(({ id, prompt, hint, period, data }) => {
    const map =
      data.kind === "location" ? { ...data.map, ...HISTORY_LOCATION_VIEW } : data.map;
    const question = { id, prompt, hint, period, kind: data.kind, map };
    if (data.kind === "location") return question;
    if (data.kind === "participants") return { ...question, options: shuffle(data.options) };
    return { ...question, options: shuffle(data.options), evidence: data.evidence };
  });
};

export const gradeHistoryAnswer = (question: HistoryQuestion, answer: HistoryAnswer) => {
  const { data, answerLabel, explanation, significance, sources } = question;
  const context = { answerLabel, explanation, significance, sources };

  if (data.kind === "location" && answer.kind === "location") {
    const distanceKm = distanceInKilometers(answer.coordinates, data.coordinates);
    const points = pointsForBattleDistance(distanceKm, data.fullRadiusKm, data.outerRadiusKm);
    const reveal: HistoryMapReveal = {
      slice: data.map.slice,
      center: data.coordinates,
      zoom: 6,
      highlightIds: [],
    };
    return {
      ...context,
      kind: data.kind,
      correctAnswer: data.coordinates,
      distanceKm,
      points,
      correctness: correctnessForPoints(points),
      reveal,
    };
  }

  if (data.kind === "participants" && answer.kind === "participants") {
    const availableIds = new Set(data.options.map(({ id }) => id));
    if (answer.optionIds.some((id) => !availableIds.has(id))) return null;
    const correctIds = new Set(data.correctOptionIds);
    const balance = answer.optionIds.reduce((sum, id) => sum + (correctIds.has(id) ? 1 : -1), 0);
    const points = Math.round(MAX_POINTS * Math.max(0, balance) / correctIds.size);
    const reveal: HistoryMapReveal = {
      slice: data.map.slice,
      center: data.map.center,
      zoom: data.map.zoom,
      highlightIds: [],
    };
    return {
      ...context,
      kind: data.kind,
      correctAnswer: data.correctOptionIds,
      points,
      correctness: correctnessForPoints(points),
      reveal,
    };
  }

  if (data.kind === "interpretation" && answer.kind === "interpretation") {
    const availableIds = new Set(data.options.map(({ id }) => id));
    if (!availableIds.has(answer.optionId)) return null;
    const correct = answer.optionId === data.correctOptionId;
    const reveal: HistoryMapReveal = {
      slice: data.revealSlice ?? data.map.slice,
      center: data.map.center,
      zoom: data.map.zoom,
      highlightIds: data.revealHighlightIds,
    };
    return {
      ...context,
      kind: data.kind,
      correctAnswer: data.correctOptionId,
      points: correct ? MAX_POINTS : 0,
      correctness: correct ? ("yes" as const) : ("no" as const),
      reveal,
    };
  }

  return null;
};
