import { sql } from "drizzle-orm";
import { Router } from "express";
import { db } from "../db/index.js";
import { formatLeaderboardEntries, parseGameModeId } from "../gameResults.js";

const LEADERBOARD_LIMIT = 50;

export const leaderboardRouter = Router();

leaderboardRouter.get("/", async (req, res) => {
  const parsed = parseGameModeId(req.query.gameModeId);
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  // Za vsakega uporabnika vzamemo njegov najboljši rezultat v izbranem načinu igre
  const result = await db.execute<{ username: string; score: number }>(sql`
    SELECT username, score
    FROM (
      SELECT DISTINCT ON (gr.user_id)
        u.username,
        gr.score,
        gr.elapsed_ms,
        gr.played_at
      FROM game_results gr
      INNER JOIN users u ON u.id = gr.user_id
      WHERE gr.game_mode_id = ${parsed.gameModeId}
      ORDER BY gr.user_id, gr.score DESC, gr.elapsed_ms ASC NULLS LAST, gr.played_at ASC
    ) best
    ORDER BY score DESC, elapsed_ms ASC NULLS LAST, played_at ASC
    LIMIT ${LEADERBOARD_LIMIT}
  `);

  res.json(formatLeaderboardEntries(result.rows));
});
