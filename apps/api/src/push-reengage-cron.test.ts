import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("./services/reengage.js", () => ({
  runInactivePushReengage: vi.fn(async () => ({
    scanned: 0,
    eligible: 0,
    sent: 0,
    failed: 0,
    skippedRecent: 0,
    days: 3,
  })),
}));

import { createApp } from "./app.js";
import { runInactivePushReengage } from "./services/reengage.js";
import { isPushReengageCronPath } from "./cron-auth.js";

const mockedRun = vi.mocked(runInactivePushReengage);

describe("push re-engage cron auth", () => {
  const prevEnv = process.env.NODE_ENV;
  const prevCron = process.env.CRON_SECRET;

  afterEach(() => {
    process.env.NODE_ENV = prevEnv;
    if (prevCron === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = prevCron;
    mockedRun.mockClear();
  });

  it("matches only the push re-engage POST path", () => {
    expect(isPushReengageCronPath("POST", "/admin/ops/push-reengage")).toBe(true);
    expect(isPushReengageCronPath("POST", "/ops/push-reengage")).toBe(true);
    expect(isPushReengageCronPath("GET", "/admin/ops/push-reengage")).toBe(false);
    expect(isPushReengageCronPath("POST", "/admin/ops/parent-digests")).toBe(false);
  });

  it("rejects a production call without the cron secret and does not send", async () => {
    process.env.NODE_ENV = "production";
    process.env.CRON_SECRET = "unit-test-cron-secret-value";
    const app = createApp();
    const res = await app.request("/admin/ops/push-reengage", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ days: 3 }),
    });
    expect(res.status).toBe(401);
    expect(mockedRun).not.toHaveBeenCalled();
  });

  it("accepts x-cron-secret and does not touch learner rows in this test", async () => {
    process.env.NODE_ENV = "production";
    process.env.CRON_SECRET = "unit-test-cron-secret-value";
    const app = createApp();
    const res = await app.request("/admin/ops/push-reengage", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-cron-secret": "unit-test-cron-secret-value",
      },
      body: JSON.stringify({ days: 3 }),
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.sent).toBe(0);
    expect(mockedRun).toHaveBeenCalledTimes(1);
    expect(mockedRun).toHaveBeenCalledWith(3);
  });

  it("rejects a bad days payload before the sender runs", async () => {
    process.env.NODE_ENV = "production";
    process.env.CRON_SECRET = "unit-test-cron-secret-value";
    const app = createApp();
    const res = await app.request("/admin/ops/push-reengage", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-cron-secret": "unit-test-cron-secret-value",
      },
      body: JSON.stringify({ days: 0 }),
    });
    expect(res.status).toBe(400);
    expect(mockedRun).not.toHaveBeenCalled();
  });
});
