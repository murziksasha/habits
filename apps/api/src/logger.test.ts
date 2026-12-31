import { describe, expect, it, vi } from "vitest";
import { log, redactLogMeta } from "./logger.js";

describe("redactLogMeta", () => {
  it("redacts secret-shaped keys and keeps request ids", () => {
    const out = redactLogMeta({
      userId: "u1",
      password: "hunter2",
      requestId: "req-1",
      req: {
        headers: {
          authorization: "Bearer abc",
          cookie: "eduforge_session=raw",
          "x-request-id": "client-id-1",
        },
      },
      nested: { totp_secret_enc: "v1:zzz", streakDays: 3, invite_code: "FAMILY" },
    });
    expect(out?.password).toBe("[REDACTED]");
    expect(out?.requestId).toBe("req-1");
    const headers = (out?.req as { headers: Record<string, string> }).headers;
    expect(headers.authorization).toBe("[REDACTED]");
    expect(headers.cookie).toBe("[REDACTED]");
    expect(headers["x-request-id"]).toBe("client-id-1");
    const nested = out?.nested as { totp_secret_enc: string; streakDays: number; invite_code: string };
    expect(nested.totp_secret_enc).toBe("[REDACTED]");
    expect(nested.invite_code).toBe("[REDACTED]");
    expect(nested.streakDays).toBe(3);
  });

  it("does not print a redacted secret from log.info", () => {
    const prev = process.env.LOG_LEVEL;
    process.env.LOG_LEVEL = "info";
    const spy = vi.spyOn(console, "log").mockImplementation(() => {});
    log.info("probe", { token: "raw-session", lessonId: "l1" });
    const line = spy.mock.calls.map((c) => String(c[0])).join("\n");
    expect(line).toContain("[REDACTED]");
    expect(line).not.toContain("raw-session");
    expect(line).toContain("l1");
    spy.mockRestore();
    if (prev === undefined) delete process.env.LOG_LEVEL;
    else process.env.LOG_LEVEL = prev;
  });
});
