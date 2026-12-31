import { afterEach, describe, expect, it, vi } from "vitest";
import { xaiChat } from "./xai.js";

const origEnv = { ...process.env };

afterEach(() => {
  process.env = { ...origEnv };
  vi.restoreAllMocks();
});

describe("xaiChat reliability", () => {
  it("falls back to local tutor when no API keys are configured", async () => {
    delete process.env.XAI_API_KEY;
    delete process.env.OPENROUTER_API_KEY;
    delete process.env.GEMINI_API_KEY;
    delete process.env.GOOGLE_API_KEY;
    const res = await xaiChat([{ role: "user", content: "Привіт" }]);
    expect(res.source).toBe("fallback");
    expect(res.model).toBe("fallback-local");
  });

  it("handles fetch timeout/network errors gracefully without throwing", async () => {
    process.env.XAI_API_KEY = "test-xai-key";
    delete process.env.TUTOR_ENABLE_FALLBACK_CHAIN;
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new DOMException("Timed out", "TimeoutError"));

    const res = await xaiChat([{ role: "user", content: "Explain Present Simple" }], {
      timeoutMs: 2000,
    });
    expect(res.source).toBe("fallback");
    expect(res.degraded).toBe(true);
    expect(res.text).toContain("AI offline");
  });

  it("uses OpenRouter fallback when fallback chain is enabled and xAI fails", async () => {
    process.env.XAI_API_KEY = "test-xai-key";
    process.env.OPENROUTER_API_KEY = "test-or-key";
    process.env.TUTOR_ENABLE_FALLBACK_CHAIN = "1";

    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("upstream error", { status: 503 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ choices: [{ message: { content: "OpenRouter reply" } }] }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      );

    const res = await xaiChat([{ role: "user", content: "What is recursion?" }]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(res.source).toBe("openrouter");
    expect(res.degraded).toBe(true);
    expect(res.text).toBe("OpenRouter reply");
  });

  it("does not call fallback providers when TUTOR_ENABLE_FALLBACK_CHAIN is off", async () => {
    process.env.XAI_API_KEY = "test-xai-key";
    process.env.OPENROUTER_API_KEY = "test-or-key";
    delete process.env.TUTOR_ENABLE_FALLBACK_CHAIN;

    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("error", { status: 500 }));

    const res = await xaiChat([{ role: "user", content: "Hi" }]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(res.source).toBe("fallback");
    expect(res.degraded).toBe(true);
  });
});
