import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  defaultLocalPlayers,
  getLocalPlayerScores,
  normalizeLocalPlayers,
  toLocalLeaderboardEntries,
  upsertLocalScore,
} from './localCoop.ts';

test('scoreboard includes every player with zero points before any answers', () => {
  assert.deepEqual(getLocalPlayerScores(['Ana', 'Luka'], [], 0), [
    { name: 'Ana', points: 0, isActive: true },
    { name: 'Luka', points: 0, isActive: false },
  ]);
  assert.deepEqual(getLocalPlayerScores([], [], 0), []);
});

test('scores stay with their players when the active turn changes and wraps', () => {
  const players = Object.freeze(['Ana', 'Luka']);
  const results = Object.freeze([800, 500, 0].map((pointsEarned) => Object.freeze({ pointsEarned })));
  for (const questionIndex of [0, 1, 2, 3, 4]) {
    const scores = getLocalPlayerScores(players, results, questionIndex);
    assert.deepEqual(scores.map(({ points }) => points), [800, 500]);
    assert.equal(scores.filter(({ isActive }) => isActive).length, 1);
    assert.equal(scores[questionIndex % 2].isActive, true);
    assert.deepEqual(scores.map(({ name }) => name), players);
  }
});

test('uneven rounds and zero-point answers are assigned correctly with more than two players', () => {
  assert.deepEqual(
    getLocalPlayerScores(['Ana', 'Luka', 'Eva'], [1, 0, 1, 1, 1].map((pointsEarned) => ({ pointsEarned })), 5),
    [
      { name: 'Ana', points: 2, isActive: false },
      { name: 'Luka', points: 1, isActive: false },
      { name: 'Eva', points: 1, isActive: true },
    ],
  );
});

test('local leaderboard accumulates player scores without changing previous state or other modes', () => {
  const otherMode = Object.freeze([{ name: 'Eva', score: 200 }]);
  const original = Object.freeze({
    1: Object.freeze([Object.freeze({ name: 'Ana', score: 100, elapsedMs: 40 })]),
    5: otherMode,
  });
  const updated = upsertLocalScore(original, 1, 'ANA', 50, 20);
  assert.deepEqual(updated[1], [{ name: 'ANA', score: 150, elapsedMs: 60 }]);
  assert.equal(updated[5], otherMode);
  assert.equal(original[1][0].score, 100);
});

test('local leaderboard orders by score, then elapsed time, and gives consecutive ranks', () => {
  let board = {};
  for (const [name, score, elapsedMs] of [
    ['Slow', 100, 90], ['Fast', 100, 20], ['Winner', 200, 100], ['Zero', 0, undefined],
  ]) {
    board = upsertLocalScore(board, 5, name, score, elapsedMs);
  }
  assert.deepEqual(toLocalLeaderboardEntries(board[5]), [
    { name: 'Winner', score: 200, rank: 1 },
    { name: 'Fast', score: 100, rank: 2 },
    { name: 'Slow', score: 100, rank: 3 },
    { name: 'Zero', score: 0, rank: 4 },
  ]);
  assert.deepEqual(toLocalLeaderboardEntries(undefined), []);
});

test('local leaderboard preserves tied entries when timing is unavailable', () => {
  let board = upsertLocalScore({}, 1, 'Ana', 100);
  board = upsertLocalScore(board, 1, 'Luka', 100);
  board = upsertLocalScore(board, 1, 'Ana', 0);
  assert.deepEqual(board[1].map(({ name }) => name), ['Ana', 'Luka']);
});

test('player normalization trims names, supplies defaults, and resolves case-insensitive collisions', () => {
  assert.deepEqual(normalizeLocalPlayers([' Ana ', 'ana', 'Ana (2)', ' ', 'Igralec 4']),
    ['Ana', 'ana (2)', 'Ana (2) (2)', 'Igralec 4', 'Igralec 4 (2)']);
  const defaults = defaultLocalPlayers();
  defaults[0] = 'Changed';
  assert.deepEqual(defaultLocalPlayers(), ['Igralec 1', 'Igralec 2']);
});
