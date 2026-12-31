import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const serviceGo = fs.readFileSync(new URL("../src/service.go", import.meta.url), "utf8");
const serverGo = fs.readFileSync(new URL("../src/server.go", import.meta.url), "utf8");

test("service.go declares small TaskReader interface and preserves error chain with %w", () => {
  assert.match(serviceGo, /type\s+TaskReader\s+interface/);
  assert.match(serviceGo, /fmt\.Errorf\([^)]*%w/);
  assert.doesNotMatch(serviceGo, /fmt\.Errorf\([^)]*%v/);
});

test("server.go configures http.Server timeouts, MaxBytesReader, context, and graceful Shutdown", () => {
  assert.doesNotMatch(serverGo, /http\.ListenAndServe\(/);
  assert.match(serverGo, /http\.Server\{/);
  assert.match(serverGo, /ReadHeaderTimeout\s*:/);
  assert.match(serverGo, /http\.MaxBytesReader\(/);
  assert.match(serverGo, /r\.Context\(\)/);
  assert.match(serverGo, /\.Shutdown\(/);
});
