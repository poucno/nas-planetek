import { requestJson } from './api';
import type {
  HistoryAnswer,
  HistoryEra,
  HistoryFeedback,
  HistoryMapReveal,
  HistoryMapSliceId,
  HistoryMapView,
  HistoryOption,
  HistoryQuestion,
  HistorySource,
  LngLat,
} from './types';

const SLICE_IDS: HistoryMapSliceId[] = ['1914', '1917', '1921', '1939', '1941', '1944'];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isCoordinate = (value: unknown, max: number) =>
  typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= max;

const isLngLat = (value: unknown): value is LngLat =>
  isRecord(value) && isCoordinate(value.lng, 180) && isCoordinate(value.lat, 90);

const isSliceId = (value: unknown): value is HistoryMapSliceId =>
  typeof value === 'string' && SLICE_IDS.includes(value as HistoryMapSliceId);

const isMapView = (value: unknown): value is HistoryMapView =>
  isRecord(value) &&
  isSliceId(value.slice) &&
  (value.compareSlice === undefined || isSliceId(value.compareSlice)) &&
  isLngLat(value.center) &&
  typeof value.zoom === 'number' && Number.isFinite(value.zoom) && value.zoom > 0 && value.zoom <= 10;

const isReveal = (value: unknown): value is HistoryMapReveal =>
  isRecord(value) &&
  isSliceId(value.slice) &&
  isLngLat(value.center) &&
  typeof value.zoom === 'number' && Number.isFinite(value.zoom) && value.zoom > 0 && value.zoom <= 10 &&
  Array.isArray(value.highlightIds) && value.highlightIds.every((id: unknown) => typeof id === 'string');

const isOption = (value: unknown): value is HistoryOption =>
  isRecord(value) && typeof value.id === 'string' && typeof value.label === 'string';

const isOptions = (value: unknown) => Array.isArray(value) && value.length > 0 && value.every(isOption);

const isSource = (value: unknown): value is HistorySource =>
  isRecord(value) && typeof value.title === 'string' &&
  typeof value.url === 'string' && /^https:\/\//i.test(value.url);

const isHistoryQuestion = (value: unknown): value is HistoryQuestion =>
  isRecord(value) &&
  typeof value.id === 'number' && Number.isInteger(value.id) &&
  typeof value.prompt === 'string' && typeof value.hint === 'string' && typeof value.period === 'string' &&
  isMapView(value.map) &&
  (value.kind === 'location' ||
    (value.kind === 'participants' && isOptions(value.options)) ||
    (value.kind === 'interpretation' && isOptions(value.options) && typeof value.evidence === 'string'));

const isHistoryFeedback = (value: unknown): value is HistoryFeedback =>
  isRecord(value) &&
  typeof value.points === 'number' && Number.isInteger(value.points) && value.points >= 0 && value.points <= 1000 &&
  (value.correctness === 'yes' || value.correctness === 'partially' || value.correctness === 'no') &&
  typeof value.answerLabel === 'string' && typeof value.explanation === 'string' &&
  typeof value.significance === 'string' &&
  Array.isArray(value.sources) && value.sources.every(isSource) &&
  isReveal(value.reveal) &&
  ((value.kind === 'location' && isLngLat(value.correctAnswer) &&
    typeof value.distanceKm === 'number' && Number.isFinite(value.distanceKm) && value.distanceKm >= 0) ||
    (value.kind === 'participants' && Array.isArray(value.correctAnswer) &&
      value.correctAnswer.every((id: unknown) => typeof id === 'string')) ||
    (value.kind === 'interpretation' && typeof value.correctAnswer === 'string'));

export const getHistoryQuestions = async (era: HistoryEra): Promise<HistoryQuestion[]> => {
  const data = await requestJson(`/history/questions?${new URLSearchParams({ era })}`);
  if (!Array.isArray(data) || !data.every(isHistoryQuestion)) {
    throw new TypeError('Strežnik je vrnil neveljavna zgodovinska vprašanja.');
  }
  return data;
};

export const checkHistoryAnswer = async (questionId: number, answer: HistoryAnswer): Promise<HistoryFeedback> => {
  const data = await requestJson('/history/questions/check', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ questionId, answer }),
  });
  if (!isHistoryFeedback(data) || data.kind !== answer.kind) {
    throw new TypeError('Strežnik je vrnil neveljavno oceno odgovora.');
  }
  return data;
};
