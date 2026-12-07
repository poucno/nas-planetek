import { requestJson } from './api';
import type {
  AuthUser,
  BestModeScore,
  GameHistoryEntry,
  GameResultDetail,
  HistoryEra,
  ProfileStats,
  SaveGameResultInput,
  UserProfile,
} from './types';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isUser = (value: unknown): value is AuthUser =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.email === 'string' &&
  typeof value.username === 'string' &&
  typeof value.createdAt === 'string';

const isDetail = (value: unknown): value is GameResultDetail =>
  isRecord(value) &&
  typeof value.prompt === 'string' &&
  typeof value.submittedAnswer === 'string' &&
  typeof value.correctAnswer === 'string' &&
  typeof value.isCorrect === 'boolean' &&
  typeof value.pointsEarned === 'number' &&
  (value.distanceKm === undefined || typeof value.distanceKm === 'number');

const isEra = (value: unknown): value is HistoryEra | null =>
  value === null || value === 'ww1' || value === 'ww2';

const isHistoryEntry = (value: unknown): value is GameHistoryEntry =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.gameModeId === 'number' &&
  isEra(value.era) &&
  typeof value.score === 'number' &&
  typeof value.maxScore === 'number' &&
  typeof value.correctAnswers === 'number' &&
  typeof value.totalQuestions === 'number' &&
  (value.elapsedMs === null || typeof value.elapsedMs === 'number') &&
  (value.details === null || (Array.isArray(value.details) && value.details.every(isDetail))) &&
  typeof value.playedAt === 'string';

const isBestScore = (value: unknown): value is BestModeScore =>
  isRecord(value) &&
  typeof value.gameModeId === 'number' &&
  typeof value.bestScore === 'number' &&
  typeof value.maxScore === 'number' &&
  typeof value.gamesPlayed === 'number';

const isStats = (value: unknown): value is ProfileStats =>
  isRecord(value) &&
  typeof value.totalGames === 'number' &&
  typeof value.totalScore === 'number' &&
  typeof value.totalCorrectAnswers === 'number' &&
  typeof value.totalQuestions === 'number' &&
  typeof value.accuracyPercent === 'number' &&
  Array.isArray(value.bestScores) &&
  value.bestScores.every(isBestScore);

export const saveGameResult = async (input: SaveGameResultInput): Promise<void> => {
  await requestJson('/games/results', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
};

export const getUserProfile = async (): Promise<UserProfile> => {
  const data = await requestJson('/profile');
  if (
    !isRecord(data) ||
    !isUser(data.user) ||
    !isStats(data.stats) ||
    !Array.isArray(data.history) ||
    !data.history.every(isHistoryEntry)
  ) {
    throw new TypeError('Invalid profile response from API');
  }

  return {
    user: data.user,
    stats: data.stats,
    history: data.history,
  };
};

export const updateProfileUsername = async (username: string): Promise<AuthUser> => {
  const data = await requestJson('/profile', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username }),
  });

  if (!isRecord(data) || !isUser(data.user)) {
    throw new TypeError('Invalid profile update response from API');
  }

  return data.user;
};

const sendJson = (path: string, method: 'POST' | 'DELETE', body: unknown) =>
  requestJson(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

export const changePassword = async (currentPassword: string, newPassword: string): Promise<void> => {
  await sendJson('/profile/password', 'POST', { currentPassword, newPassword });
};

export const deleteAccount = async (password: string): Promise<void> => {
  await sendJson('/profile', 'DELETE', { password });
};
