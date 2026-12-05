import type { LeaderboardEntry } from '@/api/types';

export type LocalLeaderboardRecord = {
  name: string;
  score: number;
  elapsedMs?: number;
};

export type LocalLeaderboardsByMode = Record<number, LocalLeaderboardRecord[]>;

export const MIN_LOCAL_PLAYERS = 2;
export const MAX_LOCAL_PLAYERS = 8;
export const MIN_LOCAL_ROUNDS = 2;
export const MAX_LOCAL_ROUNDS = 20;
export const DEFAULT_LOCAL_ROUNDS = 10;

export const defaultLocalPlayers = (): string[] => ['Igralec 1', 'Igralec 2'];

export const getLocalPlayerScores = (
  players: readonly string[],
  results: readonly { pointsEarned: number }[],
  questionIndex: number,
) => players.map((name, playerIndex) => ({
  name,
  points: results.reduce(
    (sum, result, resultIndex) =>
      resultIndex % players.length === playerIndex ? sum + result.pointsEarned : sum,
    0,
  ),
  isActive: playerIndex === questionIndex % players.length,
}));

export const normalizeLocalPlayers = (players: readonly string[]): string[] => {
  const seen = new Set<string>();
  return players.map((raw, index) => {
    const base = raw.trim() || `Igralec ${index + 1}`;
    let candidate = base;
    let suffix = 2;
    while (seen.has(candidate.toLowerCase())) {
      candidate = `${base} (${suffix})`;
      suffix += 1;
    }
    seen.add(candidate.toLowerCase());
    return candidate;
  });
};

export const upsertLocalScore = (
  current: LocalLeaderboardsByMode,
  modeId: number,
  playerName: string,
  score: number,
  elapsedMs?: number,
): LocalLeaderboardsByMode => {
  const existing = current[modeId] ?? [];
  const index = existing.findIndex(
    (entry) => entry.name.toLowerCase() === playerName.toLowerCase(),
  );

  const nextRecords = [...existing];
  if (index === -1) {
    nextRecords.push({ name: playerName, score, elapsedMs });
  } else {
    const prev = nextRecords[index];
    nextRecords[index] = {
      name: playerName,
      score: prev.score + score,
      elapsedMs:
        elapsedMs !== undefined ? (prev.elapsedMs ?? 0) + elapsedMs : prev.elapsedMs,
    };
  }

  nextRecords.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.elapsedMs !== undefined && b.elapsedMs !== undefined) {
      return a.elapsedMs - b.elapsedMs;
    }
    return 0;
  });

  return {
    ...current,
    [modeId]: nextRecords,
  };
};

export const toLocalLeaderboardEntries = (
  records: readonly LocalLeaderboardRecord[] | undefined,
): LeaderboardEntry[] =>
  (records ?? []).map((record, index) => ({
    name: record.name,
    score: record.score,
    rank: index + 1,
  }));
