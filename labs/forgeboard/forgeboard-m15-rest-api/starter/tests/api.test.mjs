import assert from "node:assert/strict";
import test from "node:test";
import { createOrdersApi, problemDetails } from "../src/orders-api.mjs";

test("problemDetails follows RFC 9457 application/problem+json", () => {
  const res = problemDetails(409, "Conflict", "Payload mismatch", "/v1/orders");
  assert.equal(res.status, 409);
  assert.equal(res.headers["content-type"], "application/problem+json");
  assert.equal(res.body.title, "Conflict");
  assert.equal(res.body.status, 409);
  assert.equal(res.body.detail, "Payload mismatch");
  assert.equal(res.body.instance, "/v1/orders");
});

test("POST /v1/orders enforces Idempotency-Key replay and 409 mismatch", () => {
  const api = createOrdersApi();
  const r1 = api.createOrder("k-1", { sku: "pro", qty: 1 });
  const r2 = api.createOrder("k-1", { sku: "pro", qty: 1 });
  const r3 = api.createOrder("k-1", { sku: "pro", qty: 2 });
  assert.equal(r1.status, 201);
  assert.equal(r2.status, 201);
  assert.equal(r1.body.id, r2.body.id);
  assert.equal(r3.status, 409);
  assert.equal(r3.headers["content-type"], "application/problem+json");
});

test("GET /v1/orders uses stable cursor pagination", () => {
  const api = createOrdersApi();
  api.createOrder("a", { sku: "s1", qty: 1 });
  api.createOrder("b", { sku: "s2", qty: 1 });
  api.createOrder("c", { sku: "s3", qty: 1 });
  const p1 = api.listOrders(null, 2);
  assert.equal(p1.items.length, 2);
  assert.equal(p1.nextCursor, p1.items[1].id);
  const p2 = api.listOrders(p1.nextCursor, 2);
  assert.equal(p2.items.length, 1);
  assert.equal(p2.nextCursor, null);
});
