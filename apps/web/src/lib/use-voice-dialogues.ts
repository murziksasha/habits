"use client";

import { useEffect, useState } from "react";
import type { CefrLevel } from "@eduforge/shared";
import { api } from "@/lib/api";

export type VoiceDialogueScenarioDto = {
  id: string;
  cefr: CefrLevel;
  titleUk: string;
  titleEn: string;
  situationUk: string;
  situationEn: string;
  userRole: string;
  partnerRole: string;
  openingLine: string;
  targetPhrases: string[];
};

export type VoiceDialoguesStatus = {
  enabled: boolean;
  scenarios: VoiceDialogueScenarioDto[];
  loading: boolean;
};

/**
 * Queries GET /voice-dialogues/scenarios to check whether VOICE_DIALOGUES_ENABLED is active.
 * Respects NEXT_PUBLIC_VOICE_DIALOGUES_ENABLED="0" as an explicit client-side kill switch.
 */
export function useVoiceDialoguesStatus(
  token: string | null | undefined,
  active = true,
): VoiceDialoguesStatus {
  const clientForceOff = process.env.NEXT_PUBLIC_VOICE_DIALOGUES_ENABLED === "0";
  const [state, setState] = useState<VoiceDialoguesStatus>({
    enabled: false,
    scenarios: [],
    loading: Boolean(active && token && !clientForceOff),
  });

  useEffect(() => {
    if (!active || !token || clientForceOff) {
      setState({ enabled: false, scenarios: [], loading: false });
      return;
    }
    let cancelled = false;
    setState((prev) => ({ ...prev, loading: true }));
    api<{ enabled: boolean; scenarios: VoiceDialogueScenarioDto[] }>("/voice-dialogues/scenarios", {
      token,
    })
      .then((res) => {
        if (cancelled) return;
        setState({
          enabled: Boolean(res.enabled),
          scenarios: Array.isArray(res.scenarios) ? res.scenarios : [],
          loading: false,
        });
      })
      .catch(() => {
        if (cancelled) return;
        setState({ enabled: false, scenarios: [], loading: false });
      });
    return () => {
      cancelled = true;
    };
  }, [active, token, clientForceOff]);

  return state;
}
