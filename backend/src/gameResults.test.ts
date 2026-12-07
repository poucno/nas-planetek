import assert from "node:assert/strict";
import { test } from "node:test";
import {
  computeProfileStats,
  formatLeaderboardEntries,
  MAX_TEXT_LENGTH,
  parseDetails,
  parseGameModeId,
  parseGameResultBody,
  validateUsername,
} from "./gameResults.js";

test("parseGameModeId accepts valid mode IDs and rejects invalid ones", () => {
  for (const id of [1, 2, 3, 4, 5, 6]) {
    assert.deepEqual(parseGameModeId(String(id)), { ok: true, gameModeId: id });
  }

  for (const invalid of [undefined, null, "", "abc", "-1", "0", "7", "1.5"]) {
    const result = parseGameModeId(invalid);
    assert.equal(result.ok, false);
  }
});

test("formatLeaderboardEntries assigns 1-based ranks and numeric scores", () => {
  assert.deepEqual(formatLeaderboardEntries([]), []);
  assert.deepEqual(
    formatLeaderboardEntries([
      { username: "Luka", score: "9500" },
      { username: "Ana", score: 8700 },
    ]),
    [
      { name: "Luka", score: 9500, rank: 1 },
      { name: "Ana", score: 8700, rank: 2 },
    ],
  );
});

test("parseGameResultBody accepts valid map, countryGuess, and history payloads", () => {
  const mapResult = parseGameResultBody({
    gameModeId: 1,
    score: 8500,
    maxScore: 10000,
    correctAnswers: 8,
    totalQuestions: 10,
  });
  assert.equal(mapResult.ok, true);
  if (mapResult.ok) {
    assert.deepEqual(mapResult.data, {
      gameModeId: 1,
      era: null,
      score: 8500,
      maxScore: 10000,
      correctAnswers: 8,
      totalQuestions: 10,
      elapsedMs: null,
      details: null,
    });
  }

  const guessResult = parseGameResultBody({
    gameModeId: 3,
    score: 7,
    maxScore: 10,
    correctAnswers: 7,
    totalQuestions: 10,
    elapsedMs: 42150,
  });
  assert.equal(guessResult.ok, true);
  if (guessResult.ok) {
    assert.equal(guessResult.data.elapsedMs, 42150);
  }

  const historyResult = parseGameResultBody({
    gameModeId: 4,
    era: "ww1",
    score: 5200,
    maxScore: 6000,
    correctAnswers: 5,
    totalQuestions: 6,
    details: [
      {
        prompt: "Kje je bila bitka pri Soči?",
        submittedAnswer: "46.00, 13.60",
        correctAnswer: "Kobarid",
        isCorrect: true,
        pointsEarned: 1000,
        distanceKm: 12.4,
      },
    ],
  });
  assert.equal(historyResult.ok, true);
  if (historyResult.ok) {
    assert.equal(historyResult.data.era, "ww1");
    assert.equal(historyResult.data.details?.length, 1);
  }
});

test("parseGameResultBody rejects invalid scores, modes, eras, and details", () => {
  const invalidPayloads = [
    null,
    {},
    { gameModeId: 99, score: 100, maxScore: 1000, correctAnswers: 1, totalQuestions: 1 },
    { gameModeId: 1, score: -1, maxScore: 1000, correctAnswers: 0, totalQuestions: 1 },
    { gameModeId: 1, score: 1001, maxScore: 1000, correctAnswers: 1, totalQuestions: 1 },
    { gameModeId: 1, score: 100, maxScore: 0, correctAnswers: 0, totalQuestions: 1 },
    { gameModeId: 1, score: 100, maxScore: 1000, correctAnswers: 2, totalQuestions: 1 },
    { gameModeId: 1, score: 100, maxScore: 1000, correctAnswers: 0, totalQuestions: 0 },
    { gameModeId: 1, score: 100, maxScore: 1000, correctAnswers: 0, totalQuestions: 101 },
    { gameModeId: 1, era: "ww1", score: 100, maxScore: 1000, correctAnswers: 1, totalQuestions: 1 },
    { gameModeId: 4, era: "ww3", score: 100, maxScore: 1000, correctAnswers: 1, totalQuestions: 1 },
    { gameModeId: 3, score: 5, maxScore: 10, correctAnswers: 5, totalQuestions: 10, elapsedMs: -5 },
    { gameModeId: 1, score: 100, maxScore: 1000, correctAnswers: 1, totalQuestions: 1, details: "bad" },
    {
      gameModeId: 1,
      score: 100,
      maxScore: 1000,
      correctAnswers: 1,
      totalQuestions: 1,
      details: [{ prompt: "Q", submittedAnswer: "A", correctAnswer: "B", isCorrect: true, pointsEarned: -1 }],
    },
    {
      gameModeId: 1,
      score: 100,
      maxScore: 1000,
      correctAnswers: 1,
      totalQuestions: 1,
      details: [{ prompt: "Q", submittedAnswer: "A", correctAnswer: "B", isCorrect: true, pointsEarned: 10, distanceKm: -3 }],
    },
  ];

  for (const payload of invalidPayloads) {
    assert.equal(parseGameResultBody(payload).ok, false);
  }
});

test("parseDetails truncates overly long text fields to MAX_TEXT_LENGTH", () => {
  const longText = "x".repeat(MAX_TEXT_LENGTH + 50);
  const parsed = parseDetails([
    {
      prompt: longText,
      submittedAnswer: longText,
      correctAnswer: longText,
      isCorrect: false,
      pointsEarned: 0,
    },
  ]);

  assert.ok(parsed);
  assert.equal(parsed[0].prompt.length, MAX_TEXT_LENGTH);
  assert.equal(parsed[0].submittedAnswer.length, MAX_TEXT_LENGTH);
  assert.equal(parsed[0].correctAnswer.length, MAX_TEXT_LENGTH);
});

test("computeProfileStats aggregates totals, accuracy, and best scores per mode", () => {
  assert.deepEqual(computeProfileStats([]), {
    totalGames: 0,
    totalScore: 0,
    totalCorrectAnswers: 0,
    totalQuestions: 0,
    accuracyPercent: 0,
    bestScores: [],
  });

  const stats = computeProfileStats([
    { gameModeId: 2, score: 7200, maxScore: 10000, correctAnswers: 7, totalQuestions: 10 },
    { gameModeId: 1, score: 8500, maxScore: 10000, correctAnswers: 8, totalQuestions: 10 },
    { gameModeId: 1, score: 9400, maxScore: 10000, correctAnswers: 9, totalQuestions: 10 },
    { gameModeId: 3, score: 6, maxScore: 10, correctAnswers: 6, totalQuestions: 10 },
  ]);

  assert.equal(stats.totalGames, 4);
  assert.equal(stats.totalScore, 25106);
  assert.equal(stats.totalCorrectAnswers, 30);
  assert.equal(stats.totalQuestions, 40);
  assert.equal(stats.accuracyPercent, 75);
  assert.deepEqual(stats.bestScores, [
    { gameModeId: 1, bestScore: 9400, maxScore: 10000, gamesPlayed: 2 },
    { gameModeId: 2, bestScore: 7200, maxScore: 10000, gamesPlayed: 1 },
    { gameModeId: 3, bestScore: 6, maxScore: 10, gamesPlayed: 1 },
  ]);
});

test("validateUsername trims valid names and rejects invalid ones", () => {
  assert.deepEqual(validateUsername("  leo_99 "), { ok: true, username: "leo_99" });
  assert.deepEqual(validateUsername("Črtomir-1."), { ok: true, username: "Črtomir-1." });

  for (const invalid of [null, 123, "ab", "a".repeat(51), "leo smith", "leo@home", "leo!"]) {
    assert.equal(validateUsername(invalid).ok, false);
  }
});

const validLandmarkResult = {
  gameModeId: 5,
  score: 1000,
  maxScore: 1000,
  correctAnswers: 1,
  totalQuestions: 1,
};

const validDetail = {
  prompt: "Kje je Kolosej?",
  submittedAnswer: "Rim",
  correctAnswer: "Kolosej",
  isCorrect: true,
  pointsEarned: 1000,
};

test("Cultural Landmarks results preserve answer details and optional timing", () => {
  const details = [{ ...validDetail, distanceKm: 0 }];
  const result = parseGameResultBody({ ...validLandmarkResult, details, elapsedMs: 0 });
  assert.deepEqual(result, {
    ok: true,
    data: { ...validLandmarkResult, details, elapsedMs: 0, era: null },
  });
  for (const era of ["ww1", "ww2"]) {
    assert.equal(parseGameResultBody({ ...validLandmarkResult, era }).ok, false);
  }
});

test("result validation rejects non-integer, non-finite, and incorrectly typed numeric fields", () => {
  for (const field of ["score", "maxScore", "correctAnswers", "totalQuestions", "elapsedMs"]) {
    for (const value of [-1, 0.5, NaN, Infinity, "1", true]) {
      assert.equal(parseGameResultBody({ ...validLandmarkResult, [field]: value }).ok, false,
        `${field} must reject ${String(value)}`);
    }
  }
});

test("result validation accepts the question limit, zero scores, and both history eras", () => {
  const result = parseGameResultBody({
    ...validLandmarkResult, score: 0, correctAnswers: 0, totalQuestions: 100,
    details: Array.from({ length: 100 }, () => ({ ...validDetail, pointsEarned: 0 })),
  });
  assert.equal(result.ok, true);
  assert.equal(parseGameResultBody({ ...validLandmarkResult, totalQuestions: 101 }).ok, false);
  for (const era of ["ww1", "ww2"]) {
    const history = parseGameResultBody({ ...validLandmarkResult, gameModeId: 4, era });
    assert.equal(history.ok, true);
    if (history.ok) assert.equal(history.data.era, era);
  }
});

test("answer details reject malformed entries and invalid distances", () => {
  assert.deepEqual(parseDetails([]), []);
  assert.equal(parseDetails(undefined), null);
  assert.equal(parseDetails(null), null);
  assert.equal(parseDetails(Array.from({ length: 101 }, () => validDetail)), null);
  for (const item of [null, 5, {}, { ...validDetail, isCorrect: "true" },
    { ...validDetail, pointsEarned: 0.5 }, { ...validDetail, prompt: null }]) {
    assert.equal(parseDetails([item]), null);
  }
  for (const distanceKm of [-1, NaN, Infinity, "0", null]) {
    assert.equal(parseDetails([{ ...validDetail, distanceKm }]), null);
  }
  assert.deepEqual(parseDetails([{ ...validDetail, distanceKm: 0.25 }]),
    [{ ...validDetail, distanceKm: 0.25 }]);
});

test("profile accuracy is weighted by question count and rounded; landmarks keep their best result", () => {
  const games = Object.freeze([
    Object.freeze({ gameModeId: 5, score: 900, maxScore: 1000, correctAnswers: 1, totalQuestions: 1 }),
    Object.freeze({ gameModeId: 1, score: 0, maxScore: 2000, correctAnswers: 0, totalQuestions: 2 }),
    Object.freeze({ gameModeId: 5, score: 800, maxScore: 2000, correctAnswers: 1, totalQuestions: 2 }),
    Object.freeze({ gameModeId: 5, score: 1500, maxScore: 3000, correctAnswers: 2, totalQuestions: 4 }),
  ]);
  const stats = computeProfileStats(games);
  assert.equal(stats.accuracyPercent, 44);
  assert.equal(stats.totalScore, 3200);
  assert.deepEqual(stats.bestScores, [
    { gameModeId: 1, bestScore: 0, maxScore: 2000, gamesPlayed: 1 },
    { gameModeId: 5, bestScore: 1500, maxScore: 3000, gamesPlayed: 3 },
  ]);
});

test("leaderboard formatting preserves database order and ties without mutating rows", () => {
  const rows = Object.freeze([
    Object.freeze({ username: "Ana", score: "1000" }),
    Object.freeze({ username: "Luka", score: 1000 }),
    Object.freeze({ username: "Eva", score: "0" }),
  ]);
  assert.deepEqual(formatLeaderboardEntries(rows), [
    { name: "Ana", score: 1000, rank: 1 },
    { name: "Luka", score: 1000, rank: 2 },
    { name: "Eva", score: 0, rank: 3 },
  ]);
});

test("username validation accepts length boundaries and Unicode but rejects whitespace and symbols", () => {
  for (const username of ["abc", "a".repeat(50), "Žan", "玩家一", "a_1.-"]) {
    assert.deepEqual(validateUsername(`  ${username}  `), { ok: true, username });
  }
  for (const username of ["", "   ", "ab", "a".repeat(51), "Ana\nLuka", "Ana\tLuka", "Ana😀", {}, []]) {
    assert.equal(validateUsername(username).ok, false);
  }
});
