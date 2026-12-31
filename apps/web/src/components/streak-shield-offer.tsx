"use client";

import { useState } from "react";
import { applyStreakOnActivity, utcDateKey } from "@eduforge/shared";
import { useAuth, type Character } from "@/lib/auth-context";
import { useLocale } from "@/lib/locale-context";
import { api } from "@/lib/api";
import { useToast } from "@/components/ui";

type ShieldResponse = {
  applied: boolean;
  streakProtected: boolean;
  reset: boolean;
  shieldsLeft: number;
  streakDays: number;
  character?: Character | null;
};

/**
 * Asks before a streak shield is spent. A consecutive day (last active yesterday)
 * does not show this — the shield covers a real gap only.
 */
export function StreakShieldOffer() {
  const { character, token, setCharacter } = useAuth();
  const { t } = useLocale();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);

  const required = Boolean(
    character?.lastActiveDate &&
      applyStreakOnActivity({
        lastActiveDate: character.lastActiveDate,
        today: utcDateKey(),
        streakDays: character.streakDays ?? 0,
        streakFreezes: character.streakFreezes ?? 0,
        shieldChoice: "ask",
      }).decisionRequired,
  );

  if (!required || !token) return null;

  async function choose(use: boolean) {
    setBusy(true);
    try {
      const res = await api<ShieldResponse>("/me/streak-shield/use", {
        method: "POST",
        token,
        body: { use },
      });
      if (res.character) setCharacter(res.character);
      toast(use ? t.streak.protected : t.streak.declined, use ? "success" : "default");
    } catch {
      toast(t.common.error, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card space-y-3 border-sky/40" aria-label={t.streak.offerTitle}>
      <h2 className="font-black">🛡️ {t.streak.offerTitle}</h2>
      <p className="text-sm font-bold text-ink-muted">{t.streak.offerBody}</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn-primary !px-4 !py-2 text-sm"
          disabled={busy}
          onClick={() => void choose(true)}
        >
          {t.streak.useShield}
        </button>
        <button
          type="button"
          className="btn-secondary !px-4 !py-2 text-sm"
          disabled={busy}
          onClick={() => void choose(false)}
        >
          {t.streak.declineShield}
        </button>
      </div>
    </section>
  );
}
