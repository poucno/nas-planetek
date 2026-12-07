import assert from "node:assert/strict";
import { test } from "node:test";
import {
  COUNTRY_GUESS_MAX_TIME_PENALTY,
  COUNTRY_GUESS_POINTS_PER_HIT,
  scoreCountryGuess,
} from "./countryGuess.js";

test("country guess keeps 1000 points per hit and caps the time penalty", () => {
  assert.equal(COUNTRY_GUESS_POINTS_PER_HIT, 1000);
  assert.equal(COUNTRY_GUESS_MAX_TIME_PENALTY, 500);
  assert.equal(scoreCountryGuess(10, 0), 10000);
  assert.equal(scoreCountryGuess(10, 60_000), 9940);
  assert.equal(scoreCountryGuess(5, 60_000), 4940);
  assert.equal(scoreCountryGuess(10, 10 * 60_000), 9500);
  assert.equal(scoreCountryGuess(0, 60_000), 0);
});
