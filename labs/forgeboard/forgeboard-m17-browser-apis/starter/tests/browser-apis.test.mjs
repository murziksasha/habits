import assert from "node:assert/strict";
import test from "node:test";
import { createSearchClient, safeStorageWrite } from "../src/search-client.mjs";

test("createSearchClient aborts previous request and ignores stale responses", async () => {
  const signals = [];
  const rendered = [];
  const fetcher = (q, signal) => {
    signals.push(signal);
    return new Promise((resolve) => {
      const delay = q === "first" ? 30 : 5;
      setTimeout(() => resolve("res:" + q), delay);
    });
  };
  const search = createSearchClient(fetcher, (r) => rendered.push(r));
  await Promise.all([search("first"), search("second")]);
  assert.equal(signals[0]?.aborted, true);
  assert.equal(signals[1]?.aborted, false);
  assert.deepEqual(rendered, ["res:second"]);
});

test("safeStorageWrite evicts cache:stale on QuotaExceededError and retries", () => {
  let hasStale = true;
  const store = new Map();
  const fakeStorage = {
    removeItem(k) { if (k === "cache:stale") hasStale = false; },
    setItem(k, v) {
      if (hasStale) { const e = new Error("quota"); e.name = "QuotaExceededError"; throw e; }
      store.set(k, v);
    },
  };
  const res = safeStorageWrite(fakeStorage, "draft", "saved");
  assert.deepEqual(res, { ok: true, evicted: true });
  assert.equal(store.get("draft"), "saved");
});
