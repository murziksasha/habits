import { afterEach, describe, expect, it } from "vitest";
import {
  consumeChallenge,
  isPasskeysEnabled,
  passkeyRoutes,
  storeChallenge,
} from "./passkeys.js";

const origEnv = { ...process.env };
afterEach(() => {
  process.env = { ...origEnv };
});

describe("passkeyRoutes", () => {
  it("defaults PASSKEYS_ENABLED to OFF and returns 404 on login/options when disabled", async () => {
    delete process.env.PASSKEYS_ENABLED;
    expect(isPasskeysEnabled()).toBe(false);

    const statusRes = await passkeyRoutes.request("/status");
    expect(statusRes.status).toBe(200);
    const statusJson = (await statusRes.json()) as { enabled: boolean };
    expect(statusJson.enabled).toBe(false);

    const loginRes = await passkeyRoutes.request("/login/options", { method: "POST" });
    expect(loginRes.status).toBe(404);
  });

  it("enforces single-use challenges", async () => {
    await storeChallenge("test-key", "challenge-xyz");
    expect(await consumeChallenge("test-key")).toBe("challenge-xyz");
    expect(await consumeChallenge("test-key")).toBeNull();
  });
});
