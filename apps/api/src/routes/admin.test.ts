import { describe, expect, it } from "vitest";
import { adminRoutes, buildAdminMetrics } from "./admin.js";

describe("adminRoutes domain split", () => {
  it("re-exports buildAdminMetrics", () => {
    expect(typeof buildAdminMetrics).toBe("function");
  });

  it("mounts all domain sub-routers under adminRoutes", () => {
    const paths = new Set(adminRoutes.routes.map((r) => `${r.method} ${r.path}`));
    // overview
    expect(paths.has("GET /stats")).toBe(true);
    expect(paths.has("GET /progress/overview")).toBe(true);
    expect(paths.has("GET /overview/classroom")).toBe(true);
    // users & security
    expect(paths.has("GET /users")).toBe(true);
    expect(paths.has("PATCH /users/:id")).toBe(true);
    expect(paths.has("DELETE /users/:id")).toBe(true);
    expect(paths.has("GET /audit")).toBe(true);
    expect(paths.has("GET /security/status")).toBe(true);
    // content
    expect(paths.has("GET /courses")).toBe(true);
    expect(paths.has("POST /lessons")).toBe(true);
    expect(paths.has("POST /units")).toBe(true);
    // ops
    expect(paths.has("GET /ops/summary")).toBe(true);
    expect(paths.has("POST /ops/weekly-learners")).toBe(true);
    // metrics
    expect(paths.has("GET /metrics")).toBe(true);
    expect(paths.has("GET /metrics.csv")).toBe(true);
    expect(paths.has("GET /metrics/funnel.csv")).toBe(true);
    // appearance
    expect(paths.has("GET /appearance")).toBe(true);
    expect(paths.has("POST /appearance/publish")).toBe(true);
  });

  it("enforces adminMiddleware on sub-router endpoints", async () => {
    const res = await adminRoutes.request("/stats");
    expect(res.status).toBe(401);
  });
});
