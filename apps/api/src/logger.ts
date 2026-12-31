/**
 * Lightweight structured JSON logger (no extra deps).
 * Fields: ts, level, msg, requestId, service, ...meta
 * `emit` redacts secret-shaped keys in meta. Do not put raw tokens in `msg`.
 *
 * Inside an HTTP request (see app.ts) every line automatically carries the
 * request id from AsyncLocalStorage, so route and service logs can be joined
 * with the access log and with Sentry events (tag `request_id`).
 */
import { AsyncLocalStorage } from "node:async_hooks";

const requestContext = new AsyncLocalStorage<{ requestId: string }>();

export function runWithRequestId<T>(requestId: string, fn: () => T): T {
  return requestContext.run({ requestId }, fn);
}

export function currentRequestId(): string | undefined {
  return requestContext.getStore()?.requestId;
}

export type LogLevel = "debug" | "info" | "warn" | "error";

const SERVICE = "api";
const LEVEL_ORDER: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

function minLevel(): LogLevel {
  const raw = (process.env.LOG_LEVEL ?? "info").toLowerCase();
  if (raw === "debug" || raw === "info" || raw === "warn" || raw === "error") return raw;
  return "info";
}

const REDACTED = "[REDACTED]";

/**
 * Key names that must never reach a log line. Matches the safe-token list:
 * passwords, session and bearer tokens, cookies, TOTP, invite codes, push keys.
 * `requestId` is kept — the flattened name does not match these fragments.
 */
function keyIsSensitive(key: string): boolean {
  const flat = key.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (flat === "auth" || flat === "endpoint") return true;
  return /password|passwd|secret|token|cookie|authorization|totp|apikey|privatekey|invitecode|p256dh|databaseurl|smtppass|backupcode/.test(
    flat,
  );
}

function redactValue(value: unknown, seen: WeakSet<object>): unknown {
  if (value === null || typeof value !== "object") return value;
  if (seen.has(value as object)) return "[Circular]";
  seen.add(value as object);
  if (Array.isArray(value)) return value.map((item) => redactValue(item, seen));
  const out: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    out[key] = keyIsSensitive(key) ? REDACTED : redactValue(child, seen);
  }
  return out;
}

/** Strip secret-shaped fields before they are JSON-logged. */
export function redactLogMeta(
  meta: Record<string, unknown> | undefined,
): Record<string, unknown> | undefined {
  if (!meta) return meta;
  return redactValue(meta, new WeakSet()) as Record<string, unknown>;
}

function emit(level: LogLevel, msg: string, meta?: Record<string, unknown>) {
  if (LEVEL_ORDER[level] < LEVEL_ORDER[minLevel()]) return;
  const requestId = currentRequestId();
  const safeMeta = redactLogMeta(meta);
  const line = JSON.stringify({
    ts: new Date().toISOString(),
    level,
    service: SERVICE,
    msg,
    ...(requestId ? { requestId } : {}),
    ...safeMeta,
  });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

export const log = {
  debug: (msg: string, meta?: Record<string, unknown>) => emit("debug", msg, meta),
  info: (msg: string, meta?: Record<string, unknown>) => emit("info", msg, meta),
  warn: (msg: string, meta?: Record<string, unknown>) => emit("warn", msg, meta),
  error: (msg: string, meta?: Record<string, unknown>) => emit("error", msg, meta),
};

/** Simple in-process request latency histogram for /metrics */
const latenciesMs: number[] = [];
const MAX_SAMPLES = 500;

/** Per-route latency tags for hot learning paths (home / submit). */
const routeLatencies = new Map<string, number[]>();
const ROUTE_MAX = 200;
const HOT_ROUTE_PREFIXES = [
  "/me/home",
  "/me/hearts",
  "/learning/next",
  "/courses/",
  "/auth/me",
];

function routeTag(path: string): string | null {
  if (path === "/me/home" || path.startsWith("/me/home?")) return "home";
  if (path.includes("/submit") || /\/lessons\/[^/]+\/submit/.test(path)) return "submit";
  if (path.startsWith("/learning/next")) return "next";
  if (path.startsWith("/learning/exams")) return "exams";
  if (HOT_ROUTE_PREFIXES.some((p) => path.startsWith(p))) {
    if (path.startsWith("/courses/")) return "courses";
    if (path.startsWith("/auth/me")) return "auth_me";
    if (path.startsWith("/me/hearts")) return "hearts";
  }
  return null;
}

export function recordLatency(ms: number, path?: string) {
  latenciesMs.push(ms);
  if (latenciesMs.length > MAX_SAMPLES) latenciesMs.shift();
  if (!path) return;
  const tag = routeTag(path);
  if (!tag) return;
  const arr = routeLatencies.get(tag) ?? [];
  arr.push(ms);
  if (arr.length > ROUTE_MAX) arr.shift();
  routeLatencies.set(tag, arr);
}

function statsFrom(samples: number[]) {
  if (!samples.length) {
    return { samples: 0, p50Ms: 0, p95Ms: 0, maxMs: 0 };
  }
  const sorted = [...samples].sort((a, b) => a - b);
  const p = (q: number) =>
    sorted[Math.min(sorted.length - 1, Math.floor(q * (sorted.length - 1)))] ?? 0;
  return {
    samples: sorted.length,
    p50Ms: Math.round(p(0.5)),
    p95Ms: Math.round(p(0.95)),
    maxMs: sorted[sorted.length - 1] ?? 0,
  };
}

export function latencyStats() {
  const byRoute: Record<string, ReturnType<typeof statsFrom>> = {};
  for (const [k, v] of routeLatencies) {
    byRoute[k] = statsFrom(v);
  }
  return { ...statsFrom(latenciesMs), byRoute };
}

/** Accept a caller-supplied id only if it is short and log-safe. */
export function sanitizeRequestId(raw: string | undefined | null): string | null {
  const v = raw?.trim();
  return v && /^[A-Za-z0-9._:-]{1,64}$/.test(v) ? v : null;
}

export function newRequestId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
