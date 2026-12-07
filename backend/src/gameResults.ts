import type { GameResultDetail } from "./db/schema.js";

export const VALID_GAME_MODE_IDS = new Set([1, 2, 3, 4, 5, 6]);
export const VALID_ERAS = new Set(["ww1", "ww2"]);
export const MAX_QUESTIONS_PER_GAME = 100;
export const MAX_TEXT_LENGTH = 500;
export const USERNAME_PATTERN = /^[\p{L}\p{N}_.-]{3,50}$/u;

const isNonNegativeInt = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0;

export type ParsedGameResultInput = {
  gameModeId: number;
  era: string | null;
  score: number;
  maxScore: number;
  correctAnswers: number;
  totalQuestions: number;
  elapsedMs: number | null;
  details: GameResultDetail[] | null;
};

export const parseDetails = (raw: unknown): GameResultDetail[] | null => {
  if (raw === undefined || raw === null) return null;
  if (!Array.isArray(raw) || raw.length > MAX_QUESTIONS_PER_GAME) return null;

  const parsed: GameResultDetail[] = [];
  for (const item of raw) {
    if (typeof item !== "object" || item === null) return null;
    const { prompt, submittedAnswer, correctAnswer, isCorrect, pointsEarned, distanceKm } =
      item as Record<string, unknown>;
    if (
      typeof prompt !== "string" ||
      typeof submittedAnswer !== "string" ||
      typeof correctAnswer !== "string" ||
      typeof isCorrect !== "boolean" ||
      !isNonNegativeInt(pointsEarned)
    ) {
      return null;
    }
    if (
      distanceKm !== undefined &&
      (typeof distanceKm !== "number" || !Number.isFinite(distanceKm) || distanceKm < 0)
    ) {
      return null;
    }
    parsed.push({
      prompt: prompt.slice(0, MAX_TEXT_LENGTH),
      submittedAnswer: submittedAnswer.slice(0, MAX_TEXT_LENGTH),
      correctAnswer: correctAnswer.slice(0, MAX_TEXT_LENGTH),
      isCorrect,
      pointsEarned,
      ...(distanceKm !== undefined ? { distanceKm } : {}),
    });
  }
  return parsed;
};

export const parseGameResultBody = (
  body: unknown,
): { ok: true; data: ParsedGameResultInput } | { ok: false; error: string } => {
  const { gameModeId, era, score, maxScore, correctAnswers, totalQuestions, elapsedMs, details } =
    (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;

  if (
    typeof gameModeId !== "number" ||
    !VALID_GAME_MODE_IDS.has(gameModeId) ||
    !isNonNegativeInt(score) ||
    !isNonNegativeInt(maxScore) ||
    maxScore < 1 ||
    score > maxScore ||
    !isNonNegativeInt(correctAnswers) ||
    !isNonNegativeInt(totalQuestions) ||
    totalQuestions < 1 ||
    totalQuestions > MAX_QUESTIONS_PER_GAME ||
    correctAnswers > totalQuestions
  ) {
    return { ok: false, error: "Neveljavni podatki o rezultatu igre" };
  }

  if (era !== undefined && era !== null) {
    if (gameModeId !== 4 || typeof era !== "string" || !VALID_ERAS.has(era)) {
      return { ok: false, error: "Neveljavno zgodovinsko obdobje" };
    }
  }

  if (elapsedMs !== undefined && elapsedMs !== null && !isNonNegativeInt(elapsedMs)) {
    return { ok: false, error: "Neveljaven čas igre" };
  }

  const parsedDetails = parseDetails(details);
  if (details !== undefined && details !== null && parsedDetails === null) {
    return { ok: false, error: "Neveljavne podrobnosti odgovorov" };
  }

  return {
    ok: true,
    data: {
      gameModeId,
      era: typeof era === "string" ? era : null,
      score,
      maxScore,
      correctAnswers,
      totalQuestions,
      elapsedMs: typeof elapsedMs === "number" ? elapsedMs : null,
      details: parsedDetails,
    },
  };
};

export const parseGameModeId = (
  raw: unknown,
): { ok: true; gameModeId: number } | { ok: false; error: string } => {
  const value = String(raw ?? "");
  if (!/^\d+$/.test(value)) {
    return { ok: false, error: "Parameter gameModeId mora biti število" };
  }
  const gameModeId = Number(value);
  if (!VALID_GAME_MODE_IDS.has(gameModeId)) {
    return { ok: false, error: "Neveljaven način igre" };
  }
  return { ok: true, gameModeId };
};

export const formatLeaderboardEntries = (rows: readonly { username: string; score: number | string }[]) =>
  rows.map((row, index) => ({
    name: row.username,
    score: Number(row.score),
    rank: index + 1,
  }));

export type GameSummaryRow = {
  gameModeId: number;
  score: number;
  maxScore: number;
  correctAnswers: number;
  totalQuestions: number;
};

export const computeProfileStats = (games: readonly GameSummaryRow[]) => {
  let totalScore = 0;
  let totalCorrectAnswers = 0;
  let totalQuestions = 0;
  const bestByMode = new Map<
    number,
    { gameModeId: number; bestScore: number; maxScore: number; gamesPlayed: number }
  >();

  for (const game of games) {
    totalScore += game.score;
    totalCorrectAnswers += game.correctAnswers;
    totalQuestions += game.totalQuestions;

    const existing = bestByMode.get(game.gameModeId);
    if (!existing) {
      bestByMode.set(game.gameModeId, {
        gameModeId: game.gameModeId,
        bestScore: game.score,
        maxScore: game.maxScore,
        gamesPlayed: 1,
      });
    } else {
      existing.gamesPlayed += 1;
      if (game.score > existing.bestScore) {
        existing.bestScore = game.score;
        existing.maxScore = game.maxScore;
      }
    }
  }

  const accuracyPercent =
    totalQuestions > 0 ? Math.round((totalCorrectAnswers / totalQuestions) * 100) : 0;

  return {
    totalGames: games.length,
    totalScore,
    totalCorrectAnswers,
    totalQuestions,
    accuracyPercent,
    bestScores: Array.from(bestByMode.values()).sort((a, b) => a.gameModeId - b.gameModeId),
  };
};

export const validateUsername = (
  raw: unknown,
): { ok: true; username: string } | { ok: false; error: string } => {
  if (typeof raw !== "string" || !USERNAME_PATTERN.test(raw.trim())) {
    return {
      ok: false,
      error:
        "Uporabniško ime mora imeti od 3 do 50 znakov in lahko vsebuje samo črke, številke, pike, vezaje in podčrtaje",
    };
  }
  return { ok: true, username: raw.trim() };
};
