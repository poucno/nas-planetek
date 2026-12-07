import { desc, eq } from "drizzle-orm";
import { Router } from "express";
import { parseAccountDeletion, parsePasswordChange } from "../account.js";
import { checkPassword, hashPassword, requireAuth } from "../auth.js";
import { db } from "../db/index.js";
import { gameResults, users } from "../db/schema.js";
import { computeProfileStats, validateUsername } from "../gameResults.js";

const HISTORY_LIMIT = 50;

const readPasswordHash = async (userId: string) => {
  const [row] = await db.select({ passwordHash: users.passwordHash }).from(users).where(eq(users.id, userId));
  return row?.passwordHash;
};

export const profileRouter = Router();

profileRouter.get("/", requireAuth, async (_req, res) => {
  const userId = res.locals.userId as string;

  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      username: users.username,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, userId));

  if (!user) {
    res.status(401).json({ error: "Prijava je potrebna" });
    return;
  }

  const allGames = await db
    .select({
      id: gameResults.id,
      gameModeId: gameResults.gameModeId,
      era: gameResults.era,
      score: gameResults.score,
      maxScore: gameResults.maxScore,
      correctAnswers: gameResults.correctAnswers,
      totalQuestions: gameResults.totalQuestions,
      elapsedMs: gameResults.elapsedMs,
      details: gameResults.details,
      playedAt: gameResults.playedAt,
    })
    .from(gameResults)
    .where(eq(gameResults.userId, userId))
    .orderBy(desc(gameResults.playedAt));

  res.json({
    user,
    stats: computeProfileStats(allGames),
    history: allGames.slice(0, HISTORY_LIMIT),
  });
});

profileRouter.patch("/", requireAuth, async (req, res) => {
  const userId = res.locals.userId as string;
  const parsed = validateUsername((req.body as Record<string, unknown> | undefined)?.username);
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  try {
    const [updated] = await db
      .update(users)
      .set({ username: parsed.username })
      .where(eq(users.id, userId))
      .returning({
        id: users.id,
        email: users.email,
        username: users.username,
        createdAt: users.createdAt,
      });

    if (!updated) {
      res.status(401).json({ error: "Prijava je potrebna" });
      return;
    }

    res.json({ user: updated });
  } catch (error) {
    const { code, constraint } = ((error as Error).cause ?? {}) as { code?: string; constraint?: string };
    if (code === "23505" && constraint === "users_username_lower_idx") {
      res.status(409).json({ error: "Uporabniško ime je že zasedeno" });
      return;
    }
    throw error;
  }
});

// Napačno trenutno geslo vrne 403, ne 401, ker frontend ob 401 odjavi uporabnika
profileRouter.post("/password", requireAuth, async (req, res) => {
  const userId = res.locals.userId as string;
  const parsed = parsePasswordChange(req.body);
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const passwordHash = await readPasswordHash(userId);
  if (!passwordHash) {
    res.status(401).json({ error: "Prijava je potrebna" });
    return;
  }
  if (!(await checkPassword(passwordHash, parsed.currentPassword))) {
    res.status(403).json({ error: "Trenutno geslo ni pravilno" });
    return;
  }

  await db
    .update(users)
    .set({ passwordHash: await hashPassword(parsed.newPassword) })
    .where(eq(users.id, userId));

  res.json({ ok: true });
});

// Izbris računa je trajen, rezultati se izbrišejo skupaj z njim (onDelete: cascade)
profileRouter.delete("/", requireAuth, async (req, res) => {
  const userId = res.locals.userId as string;
  const parsed = parseAccountDeletion(req.body);
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const passwordHash = await readPasswordHash(userId);
  if (!passwordHash) {
    res.status(401).json({ error: "Prijava je potrebna" });
    return;
  }
  if (!(await checkPassword(passwordHash, parsed.password))) {
    res.status(403).json({ error: "Geslo ni pravilno" });
    return;
  }

  await db.delete(users).where(eq(users.id, userId));
  res.json({ ok: true });
});
