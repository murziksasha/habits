// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { UI, VOICE_DIALOGUE_SCENARIOS } from "@eduforge/shared";
import { DialoguesClient } from "./dialogues-client";

const apiMock = vi.fn<(...args: unknown[]) => Promise<unknown>>();
const speakTextMock = vi.fn<(...args: unknown[]) => Promise<void>>(() => Promise.resolve());
const listenOnceMock = vi.fn<(...args: unknown[]) => Promise<{ transcript: string; confidence: number }>>();
let searchParamsString = "";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(searchParamsString),
}));

vi.mock("@/lib/locale-context", () => ({
  useLocale: () => ({ locale: "uk" as const, setLocale: vi.fn(), t: UI }),
}));

vi.mock("@/lib/auth-context", () => ({
  useAuth: () => ({
    user: { id: "u1", email: "test@eduforge.test", role: "user", displayName: "Test" },
    token: "cookie",
    loading: false,
  }),
}));

vi.mock("@/lib/api", () => ({
  api: (...args: unknown[]) => apiMock(...args),
}));

vi.mock("@/lib/speech", () => ({
  speakText: (...args: unknown[]) => speakTextMock(...args),
  listenOnce: (...args: unknown[]) => listenOnceMock(...args),
}));

afterEach(() => {
  cleanup();
  apiMock.mockReset();
  speakTextMock.mockReset();
  listenOnceMock.mockReset();
  searchParamsString = "";
});

describe("DialoguesClient", () => {
  it("hides scenarios and shows disabled notice when VOICE_DIALOGUES_ENABLED is off", async () => {
    apiMock.mockResolvedValueOnce({ enabled: false, scenarios: VOICE_DIALOGUE_SCENARIOS });
    render(<DialoguesClient />);

    expect(await screen.findByText(new RegExp(UI.voiceDialogues.disabledTitle))).toBeTruthy();
    expect(screen.queryByRole("button", { name: new RegExp(UI.voiceDialogues.startScenario) })).toBeNull();
  });

  it("filters scenarios by CEFR, runs a text turn, and shows phrase feedback", async () => {
    apiMock
      .mockResolvedValueOnce({ enabled: true, scenarios: VOICE_DIALOGUE_SCENARIOS })
      .mockResolvedValueOnce({
        reply: "Sure thing! Would you like that to have here or to go?",
        source: "scripted",
        matchedPhrases: ["I would like", "please"],
        missingPhrases: ["to go", "how much"],
      });

    render(<DialoguesClient />);

    expect(await screen.findByText("Замовлення в кав'ярні")).toBeTruthy();

    // Filter to C1 and verify A1 card disappears
    fireEvent.click(screen.getByRole("button", { name: /C1 \(3\)/ }));
    expect(screen.queryByText("Замовлення в кав'ярні")).toBeNull();
    expect(screen.getByText("Захист архітектурного рішення")).toBeTruthy();

    // Switch back to A1 and start cafe-order
    fireEvent.click(screen.getByRole("button", { name: /A1 \(3\)/ }));
    const startButtons = screen.getAllByRole("button", {
      name: new RegExp(UI.voiceDialogues.startScenario),
    });
    fireEvent.click(startButtons[0]!);

    expect(screen.getByText("Good morning! What can I get for you today?")).toBeTruthy();

    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "I would like a latte, please." } });
    fireEvent.click(screen.getByRole("button", { name: UI.voiceDialogues.sendBtn }));

    expect(
      await screen.findByText("Sure thing! Would you like that to have here or to go?"),
    ).toBeTruthy();
    expect(screen.getByText(/I would like, please/)).toBeTruthy();
  });

  it("falls back gracefully to text input when speech recognition is unavailable", async () => {
    searchParamsString = "scenario=cafe-order";
    apiMock.mockResolvedValueOnce({ enabled: true, scenarios: VOICE_DIALOGUE_SCENARIOS });
    listenOnceMock.mockRejectedValueOnce(new Error("recognition_unsupported"));

    render(<DialoguesClient />);
    expect(await screen.findByText("Good morning! What can I get for you today?")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: new RegExp(UI.voiceDialogues.speakBtn) }));
    await waitFor(() => {
      expect(screen.getByText(UI.voiceDialogues.recognitionFallback)).toBeTruthy();
    });
  });
});
