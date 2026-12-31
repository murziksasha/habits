import { afterEach, describe, expect, it } from "vitest";
import { consumeTutorBudget, resetTutorBudgetMemoryForTests } from "./tutor-budget.js";

const origEnv = { ...process.env };

afterEach(() => {
  process.env = { ...origEnv };
  resetTutorBudgetMemoryForTests();
});

describe("tutor daily budget", () => {
  it("allows requests when enforcement flag is OFF (default)", async () => {
    delete process.env.TUTOR_BUDGET_ENFORCE;
    process.env.TUTOR_DAILY_USER_LIMIT = "1";
    const r1 = await consumeTutorBudget("u1");
    const r2 = await consumeTutorBudget("u1");
    expect(r1.allowed).toBe(true);
    expect(r2.allowed).toBe(true);
    expect(r2.enforced).toBe(false);
  });

  it("blocks user requests over daily limit when TUTOR_BUDGET_ENFORCE=1", async () => {
    process.env.TUTOR_BUDGET_ENFORCE = "1";
    process.env.TUTOR_DAILY_USER_LIMIT = "2";
    process.env.TUTOR_DAILY_GLOBAL_LIMIT = "100";

    expect((await consumeTutorBudget("u1")).allowed).toBe(true);
    expect((await consumeTutorBudget("u1")).allowed).toBe(true);
    const blocked = await consumeTutorBudget("u1");
    expect(blocked.allowed).toBe(false);
    expect(blocked.reason).toBe("user_daily_limit");
  });

  it("blocks when global daily limit is reached", async () => {
    process.env.TUTOR_BUDGET_ENFORCE = "1";
    process.env.TUTOR_DAILY_USER_LIMIT = "10";
    process.env.TUTOR_DAILY_GLOBAL_LIMIT = "2";

    expect((await consumeTutorBudget("u1")).allowed).toBe(true);
    expect((await consumeTutorBudget("u2")).allowed).toBe(true);
    const blocked = await consumeTutorBudget("u3");
    expect(blocked.allowed).toBe(false);
    expect(blocked.reason).toBe("global_daily_limit");
  });
});
