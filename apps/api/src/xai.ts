/**
 * AI Tutor multi-provider chat client with timeout, error handling, and local fallback.
 *
 * Primary: xAI (XAI_API_KEY, XAI_MODEL default grok-4.7)
 * Optional fallback chain (enable with TUTOR_ENABLE_FALLBACK_CHAIN=1):
 *   - OpenRouter (OPENROUTER_API_KEY, OPENROUTER_MODEL)
 *   - Gemini (GEMINI_API_KEY or GOOGLE_API_KEY, GEMINI_MODEL)
 * Final safety net: deterministic local rule-based fallbackTutor.
 */

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };
export type TutorProvider = "xai" | "openrouter" | "gemini";
export type TutorSource = TutorProvider | "fallback";

export type TutorChatResult = {
  text: string;
  model: string;
  source: TutorSource;
  degraded?: boolean;
};

export function tutorTimeoutMs(): number {
  const raw = Number(process.env.TUTOR_TIMEOUT_MS ?? 20_000);
  if (!Number.isFinite(raw)) return 20_000;
  return Math.min(60_000, Math.max(2_000, Math.floor(raw)));
}

export function isFallbackChainEnabled(): boolean {
  return process.env.TUTOR_ENABLE_FALLBACK_CHAIN === "1";
}

function providerHasKey(p: TutorProvider): boolean {
  if (p === "xai") return Boolean(process.env.XAI_API_KEY);
  if (p === "openrouter") return Boolean(process.env.OPENROUTER_API_KEY);
  return Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY);
}

export function resolveProviderOrder(): TutorProvider[] {
  const raw = process.env.TUTOR_PROVIDER_ORDER ?? "xai,openrouter,gemini";
  const parsed = raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter((s): s is TutorProvider =>
      s === "xai" || s === "openrouter" || s === "gemini",
    );
  const unique = [...new Set(parsed)];
  if (!unique.length) return ["xai"];
  return isFallbackChainEnabled() ? unique : [unique[0]!];
}

export function configuredTutorProviders(): TutorProvider[] {
  return resolveProviderOrder().filter(providerHasKey);
}

export function xaiConfigured(): boolean {
  return configuredTutorProviders().length > 0;
}

async function callOpenAiCompatible(opts: {
  url: string;
  apiKey: string;
  model: string;
  messages: ChatMessage[];
  temperature: number;
  timeoutMs: number;
  extraHeaders?: Record<string, string>;
}): Promise<string | null> {
  const res = await fetch(opts.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${opts.apiKey}`,
      "Content-Type": "application/json",
      ...opts.extraHeaders,
    },
    body: JSON.stringify({
      model: opts.model,
      temperature: opts.temperature,
      messages: opts.messages,
    }),
    signal: AbortSignal.timeout(opts.timeoutMs),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    console.error("[tutor]", opts.url, res.status, errText.slice(0, 300));
    return null;
  }
  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  return data.choices?.[0]?.message?.content?.trim() || null;
}

async function callGemini(opts: {
  apiKey: string;
  model: string;
  messages: ChatMessage[];
  temperature: number;
  timeoutMs: number;
}): Promise<string | null> {
  const systemText = opts.messages
    .filter((m) => m.role === "system")
    .map((m) => m.content)
    .join("\n\n");
  const contents = opts.messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(opts.model)}:generateContent?key=${encodeURIComponent(opts.apiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...(systemText ? { systemInstruction: { parts: [{ text: systemText }] } } : {}),
      contents,
      generationConfig: { temperature: opts.temperature },
    }),
    signal: AbortSignal.timeout(opts.timeoutMs),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    console.error("[tutor:gemini]", res.status, errText.slice(0, 300));
    return null;
  }
  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? "")
    .join("")
    .trim();
  return text || null;
}

async function tryProvider(
  provider: TutorProvider,
  messages: ChatMessage[],
  opts: { model?: string; temperature: number; timeoutMs: number },
): Promise<TutorChatResult | null> {
  try {
    if (provider === "xai") {
      const apiKey = process.env.XAI_API_KEY;
      if (!apiKey) return null;
      const model = opts.model ?? process.env.XAI_MODEL ?? "grok-4.7";
      const text = await callOpenAiCompatible({
        url: "https://api.x.ai/v1/chat/completions",
        apiKey,
        model,
        messages,
        temperature: opts.temperature,
        timeoutMs: opts.timeoutMs,
      });
      return text ? { text, model, source: "xai" } : null;
    }

    if (provider === "openrouter") {
      const apiKey = process.env.OPENROUTER_API_KEY;
      if (!apiKey) return null;
      const model = process.env.OPENROUTER_MODEL ?? "openai/gpt-4o-mini";
      const extraHeaders: Record<string, string> = {};
      if (process.env.OPENROUTER_SITE_URL) extraHeaders["HTTP-Referer"] = process.env.OPENROUTER_SITE_URL;
      if (process.env.OPENROUTER_APP_NAME) extraHeaders["X-Title"] = process.env.OPENROUTER_APP_NAME;
      const text = await callOpenAiCompatible({
        url: "https://openrouter.ai/api/v1/chat/completions",
        apiKey,
        model,
        messages,
        temperature: opts.temperature,
        timeoutMs: opts.timeoutMs,
        extraHeaders,
      });
      return text ? { text, model, source: "openrouter" } : null;
    }

    if (provider === "gemini") {
      const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
      if (!apiKey) return null;
      const model = process.env.GEMINI_MODEL ?? "gemini-3.8-flash";
      const text = await callGemini({
        apiKey,
        model,
        messages,
        temperature: opts.temperature,
        timeoutMs: opts.timeoutMs,
      });
      return text ? { text, model, source: "gemini" } : null;
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`[tutor:${provider}] request failed:`, msg.slice(0, 300));
  }
  return null;
}

export async function xaiChat(
  messages: ChatMessage[],
  opts?: { model?: string; temperature?: number; timeoutMs?: number },
): Promise<TutorChatResult> {
  const providers = configuredTutorProviders();
  if (!providers.length) {
    return {
      text: fallbackTutor(messages),
      model: "fallback-local",
      source: "fallback",
    };
  }

  const temperature = opts?.temperature ?? 0.6;
  const timeoutMs = opts?.timeoutMs ?? tutorTimeoutMs();

  for (let i = 0; i < providers.length; i++) {
    const provider = providers[i]!;
    const res = await tryProvider(provider, messages, {
      model: i === 0 ? opts?.model : undefined,
      temperature,
      timeoutMs,
    });
    if (res) {
      return i > 0 ? { ...res, degraded: true } : res;
    }
  }

  return {
    text: fallbackTutor(messages) + "\n\n_(AI offline — local tutor)_",
    model: "fallback-local",
    source: "fallback",
    degraded: true,
  };
}

export function fallbackTutor(messages: ChatMessage[]): string {
  const last = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  const q = last.toLowerCase();

  if (/hello|привіт|hi\b/.test(q)) {
    return "Привіт! Я локальний репетитор EduForge (без XAI_API_KEY). Запитай про англійську, шахи, друк, швидкочитання чи логіку — дам коротку підказку. / Hello! Local tutor mode.";
  }
  if (/chess|шах|мат|king|ферзь|рокіров/.test(q)) {
    return "Шахи: король ходить на 1 клітину, ферзь — як тура+слон. Рокіровка — король на 2, тура «через» нього. Тактика: шукай вилки, зв'язки, слабкі клітини біля короля.";
  }
  if (/english|англій|present simple|past simple|grammar/.test(q)) {
    return "English tip: Present Simple = факти/звички (I work). Present Continuous = зараз (I am working). Past Simple = yesterday/ago (I worked). Склади 3 речення про свій день — і надішли, перевірю.";
  }
  if (/typing|друк|wpm|клавіатур/.test(q)) {
    return "Друк: тримай зап'ястя рівно, home row ASDF / JKL;. Не дивись на клавіші. Краще 5×5 хв точно, ніж 30 хв з помилками.";
  }
  if (/read|читан|rsvp|швідк/.test(q)) {
    return "Швидкочитання: RSVP прибирає саккади. Почни з комфортного WPM, потім +10–20. Завжди перевіряй comprehension — швидкість без розуміння марна.";
  }
  if (/logic|логік|послідов|pattern/.test(q)) {
    return "Логіка: 1) знайди крок ( +n, ×n, чергування ); 2) відсій варіанти; 3) перевір на краях. Для вербальних задач — визнач відношення A:B, потім застосуй до C.";
  }
  if (/flash|карт|srs|повтор/.test(q)) {
    return "SRS: Again (1) якщо не знаєш, Good (3) якщо згадав, Easy (4) якщо миттєво. Краще щодня 10 карток, ніж 100 раз на тиждень.";
  }
  return "Отримав запитання! Щоб отримати розгорнуту AI-відповідь, задай XAI_API_KEY у .env. Поки працюю в локальному режимі — уточни тему (English / Chess / Typing / Reading / Logic / Programming), і я дам короткий конспект та 1 вправу.";
}
