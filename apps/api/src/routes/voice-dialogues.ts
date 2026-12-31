/**
 * Voice & text role-play dialogues for English learners (/voice-dialogues/*).
 * Gated behind VOICE_DIALOGUES_ENABLED=1 (defaults OFF).
 */

import { Hono } from "hono";
import {
  VOICE_DIALOGUE_SCENARIOS,
  findVoiceScenario,
  scoreTargetPhrases,
} from "@eduforge/shared";
import { sanitizeUserText } from "@eduforge/shared";
import { z } from "zod";
import { authMiddleware, type AuthedUser } from "../auth.js";
import { rateLimit } from "../rate-limit.js";
import { consumeTutorBudget } from "../services/tutor-budget.js";
import { xaiChat, xaiConfigured } from "../xai.js";

type Vars = { user: AuthedUser };

export const voiceDialogueRoutes = new Hono<{ Variables: Vars }>();

export function isVoiceDialoguesEnabled(): boolean {
  return process.env.VOICE_DIALOGUES_ENABLED === "1";
}

voiceDialogueRoutes.get("/scenarios", authMiddleware, (c) => {
  return c.json({
    enabled: isVoiceDialoguesEnabled(),
    scenarios: VOICE_DIALOGUE_SCENARIOS.map((s) => ({
      id: s.id,
      cefr: s.cefr,
      titleUk: s.titleUk,
      titleEn: s.titleEn,
      situationUk: s.situationUk,
      situationEn: s.situationEn,
      userRole: s.userRole,
      partnerRole: s.partnerRole,
      openingLine: s.openingLine,
      targetPhrases: s.targetPhrases,
    })),
  });
});

const turnSchema = z.object({
  scenarioId: z.string().min(1).max(64),
  userText: z.string().min(1).max(1000),
  turnIndex: z.number().int().min(0).max(20).optional().default(0),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(1000),
      }),
    )
    .max(12)
    .optional()
    .default([]),
});

voiceDialogueRoutes.post("/turn", authMiddleware, async (c) => {
  if (!isVoiceDialoguesEnabled()) {
    return c.json({ error: "voice_dialogues_disabled" }, 404);
  }
  const user = c.get("user");
  const rl = await rateLimit({ key: `voice:${user.id}`, limit: 30, windowMs: 60_000 });
  if (!rl.ok) return c.json({ error: "rate_limited", retryAfter: rl.retryAfterSec }, 429);

  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = turnSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: "invalid_input" }, 400);

  const scenario = findVoiceScenario(parsed.data.scenarioId);
  if (!scenario) return c.json({ error: "scenario_not_found" }, 404);

  const cleanText = sanitizeUserText(parsed.data.userText, 1000);
  if (!cleanText) return c.json({ error: "invalid_input" }, 400);

  const phraseCheck = scoreTargetPhrases(cleanText, scenario.targetPhrases);
  const fallbackReply =
    scenario.fallbackReplies[parsed.data.turnIndex % scenario.fallbackReplies.length] ??
    scenario.fallbackReplies[0]!;

  if (!xaiConfigured()) {
    return c.json({
      reply: fallbackReply,
      source: "scripted",
      matchedPhrases: phraseCheck.matched,
      missingPhrases: phraseCheck.missing,
    });
  }

  const budget = await consumeTutorBudget(user.id);
  if (!budget.allowed) {
    return c.json({
      reply: fallbackReply,
      source: "scripted",
      budgetExceeded: true,
      matchedPhrases: phraseCheck.matched,
      missingPhrases: phraseCheck.missing,
    });
  }

  const ai = await xaiChat(
    [
      {
        role: "system",
        content: `You are role-playing as "${scenario.partnerRole}" with an English learner (CEFR ${scenario.cefr}) playing "${scenario.userRole}". Situation: ${scenario.situationEn}. Keep replies concise (1–3 natural sentences), stay in character, and gently encourage using phrases like: ${scenario.targetPhrases.join(", ")}.`,
      },
      ...parsed.data.history,
      { role: "user", content: cleanText },
    ],
    { temperature: 0.7 },
  );

  return c.json({
    reply: ai.source === "fallback" ? fallbackReply : ai.text,
    source: ai.source === "fallback" ? "scripted" : ai.source,
    model: ai.model,
    matchedPhrases: phraseCheck.matched,
    missingPhrases: phraseCheck.missing,
  });
});
