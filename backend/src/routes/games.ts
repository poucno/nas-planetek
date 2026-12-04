import { Router } from "express";
import { requireAuth } from "../auth.js";
import { db } from "../db/index.js";
import { gameResults } from "../db/schema.js";
import { parseGameResultBody } from "../gameResults.js";

export const gamesRouter = Router();

gamesRouter.post("/results", requireAuth, async (req, res) => {
  const parsed = parseGameResultBody(req.body);
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const [saved] = await db
    .insert(gameResults)
    .values({
      userId: res.locals.userId,
      ...parsed.data,
    })
    .returning({
      id: gameResults.id,
      gameModeId: gameResults.gameModeId,
      era: gameResults.era,
      score: gameResults.score,
      maxScore: gameResults.maxScore,
      correctAnswers: gameResults.correctAnswers,
      totalQuestions: gameResults.totalQuestions,
      elapsedMs: gameResults.elapsedMs,
      playedAt: gameResults.playedAt,
    });

  res.status(201).json(saved);
});
