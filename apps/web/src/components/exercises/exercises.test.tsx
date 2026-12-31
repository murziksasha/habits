// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { UI } from "@eduforge/shared";
import { McqExercise } from "./mcq";
import { TextExercise } from "./text";
import { OrderWordsExercise } from "./order-words";
import { MatchExercise } from "./match";
import { ConceptExercise } from "./concept";
import { NumericExercise } from "./numeric";

let mockLocale: "uk" | "en" = "uk";

vi.mock("@/lib/locale-context", () => ({
  useLocale: () => ({
    locale: mockLocale,
    setLocale: (l: "uk" | "en") => {
      mockLocale = l;
    },
    t: UI,
  }),
}));

vi.mock("@/lib/auth-context", () => ({
  useAuth: () => ({
    user: { id: "u1", email: "test@eduforge.test", role: "user", displayName: "Test" },
    token: "cookie",
    loading: false,
  }),
}));

vi.mock("@/components/speak-button", () => ({
  SpeakButton: () => null,
}));

vi.mock("@/components/circuit/katex-math", () => ({
  KaTeXMath: ({ math }: { math: string }) => <span>{math}</span>,
  FormattedFormulaText: ({ text }: { text: string }) => <span>{text}</span>,
}));

afterEach(() => {
  cleanup();
  mockLocale = "uk";
});

describe("McqExercise", () => {
  const ex = {
    id: "mcq-1",
    type: "mcq",
    promptUk: "Оберіть вітання",
    promptEn: "Choose a greeting",
    options: ["Hello", "Goodbye", "Table"],
    optionsEn: ["Hello", "Goodbye", "Table"],
    correctIndex: 0,
    hintUk: "Починається на H",
  };

  it("soft-grades a wrong answer and submits when correct", () => {
    const onAnswer = vi.fn();
    render(<McqExercise exercise={ex} onAnswer={onAnswer} />);

    // Select wrong option
    fireEvent.click(screen.getByRole("radio", { name: /Goodbye/i }));
    fireEvent.click(screen.getByRole("button", { name: /Перевірити|Check/i }));
    expect(onAnswer).not.toHaveBeenCalled();

    // Select correct option
    fireEvent.click(screen.getByRole("radio", { name: /Hello/i }));
    fireEvent.click(screen.getByRole("button", { name: /Перевірити|Check/i }));
    expect(onAnswer).toHaveBeenCalledWith(0);
  });

  it("renders English prompt when locale is en", () => {
    mockLocale = "en";
    render(<McqExercise exercise={ex} onAnswer={vi.fn()} />);
    expect(screen.getByText("Choose a greeting")).toBeTruthy();
  });
});

describe("TextExercise", () => {
  const ex = {
    id: "txt-1",
    type: "translate",
    promptUk: "Перекладіть фразу",
    source: "Good morning",
  };

  it("keeps check disabled until non-empty input and submits on Enter or button click", () => {
    const onAnswer = vi.fn();
    render(<TextExercise exercise={ex} onAnswer={onAnswer} />);

    const btn = screen.getByRole("button", { name: /Перевірити|Check/i }) as HTMLButtonElement;
    expect(btn.disabled).toBe(true);

    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "доброго ранку" } });
    expect(btn.disabled).toBe(false);

    fireEvent.keyDown(input, { key: "Enter" });
    expect(onAnswer).toHaveBeenCalledWith("доброго ранку");

    fireEvent.click(btn);
    expect(onAnswer).toHaveBeenCalledTimes(2);
  });
});

describe("OrderWordsExercise", () => {
  const ex = {
    id: "ord-1",
    type: "order_words",
    promptUk: "Складіть речення",
    words: ["My", "name", "is", "Anna"],
    correct: ["My", "name", "is", "Anna"],
  };

  it("builds sentence from word pool, handles wrong order, and submits right order", () => {
    const onAnswer = vi.fn();
    render(<OrderWordsExercise exercise={ex} onAnswer={onAnswer} />);

    const pool = screen.getByLabelText("word pool");
    const pickWord = (w: string) => {
      const btn = Array.from(pool.querySelectorAll("button")).find((b) =>
        new RegExp(`(?:^|\\d+\\.\\s*)${w}$`).test(b.textContent?.trim() ?? ""),
      );
      if (!btn) throw new Error(`Word not found: ${w}`);
      fireEvent.click(btn);
    };

    // Wrong order first
    pickWord("Anna");
    pickWord("is");
    pickWord("name");
    pickWord("My");
    fireEvent.click(screen.getByRole("button", { name: /Перевірити|Check/i }));
    expect(onAnswer).not.toHaveBeenCalled();

    // Clear built words by clicking them back
    const built = screen.getByLabelText("built");
    while (built.querySelector("button")) {
      fireEvent.click(built.querySelector("button")!);
    }

    // Correct order
    pickWord("My");
    pickWord("name");
    pickWord("is");
    pickWord("Anna");
    fireEvent.click(screen.getByRole("button", { name: /Перевірити|Check/i }));
    expect(onAnswer).toHaveBeenCalledWith(["My", "name", "is", "Anna"]);
  });
});

describe("MatchExercise", () => {
  const ex = {
    id: "match-1",
    type: "match",
    promptUk: "Зіставте пари",
    pairs: [
      { left: "Hello", right: "Привіт" },
      { left: "Bye", right: "Бувай" },
    ],
  };

  it("supports pairing, undoing last pair, and submitting all pairs", () => {
    const onAnswer = vi.fn();
    render(<MatchExercise exercise={ex} onAnswer={onAnswer} />);

    const leftCol = screen.getByLabelText("left");
    const rightCol = screen.getByLabelText("right");
    const clickIn = (el: HTMLElement, text: string) => {
      const btn = Array.from(el.querySelectorAll("button")).find((b) =>
        b.textContent?.includes(text),
      );
      if (!btn) throw new Error(`Button not found: ${text}`);
      fireEvent.click(btn);
    };

    // Mistaken pair + undo
    clickIn(leftCol, "Hello");
    clickIn(rightCol, "Бувай");
    fireEvent.click(screen.getByRole("button", { name: /Скасувати останню пару|Undo last pair/i }));

    // Correct pairs
    clickIn(leftCol, "Hello");
    clickIn(rightCol, "Привіт");
    clickIn(leftCol, "Bye");
    clickIn(rightCol, "Бувай");

    fireEvent.click(screen.getByRole("button", { name: /Перевірити|Check/i }));
    expect(onAnswer).toHaveBeenCalledWith([
      { left: "Hello", right: "Привіт" },
      { left: "Bye", right: "Бувай" },
    ]);
  });
});

describe("ConceptExercise", () => {
  it("renders theory and submits on acknowledge", () => {
    const onAnswer = vi.fn();
    render(
      <ConceptExercise
        exercise={{
          id: "c-1",
          type: "concept",
          promptUk: "Привітання",
          bodyUk: "Hello використовується в будь-який час доби.",
          keyPointsUk: ["Універсальне вітання"],
        }}
        onAnswer={onAnswer}
      />,
    );
    expect(screen.getByText(/Hello використовується/i)).toBeTruthy();
    expect(screen.getByText("Універсальне вітання")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Зрозуміло|Got it/i }));
    expect(onAnswer).toHaveBeenCalledTimes(1);
  });
});

describe("NumericExercise", () => {
  const ex = {
    id: "num-1",
    type: "numeric",
    promptUk: "Обчисліть струм",
    target: 2,
    absTolerance: 0.1,
    unit: "A",
  };

  it("rejects wrong value with soft feedback and submits correct value", () => {
    const onAnswer = vi.fn();
    render(<NumericExercise exercise={ex} onAnswer={onAnswer} />);

    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: /Перевірити|Check/i }));
    expect(onAnswer).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: "2" } });
    fireEvent.click(screen.getByRole("button", { name: /Перевірити|Check/i }));
    expect(onAnswer).toHaveBeenCalledWith("2");
  });
});
