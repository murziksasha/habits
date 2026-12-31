export function problemDetails(status, title, detail, instance) {
  return {
    status,
    headers: { "content-type": "application/problem+json" },
    body: { type: "about:blank", title, status, detail, instance },
  };
}

export function createOrdersApi() {
  const orders = [];
  const idem = new Map();
  let seq = 0;

  return {
    createOrder(key, payload) {
      if (!key) {
        return problemDetails(400, "Missing Idempotency-Key", "Idempotency-Key header is required", "/v1/orders");
      }
      const sig = JSON.stringify(payload);
      const prev = idem.get(key);
      if (prev) {
        if (prev.sig !== sig) {
          return problemDetails(409, "Idempotency Conflict", "Key reused with different payload", "/v1/orders");
        }
        return prev.res;
      }
      const order = { id: "ord_" + (++seq), ...payload };
      orders.push(order);
      const res = { status: 201, headers: { "content-type": "application/json" }, body: order };
      idem.set(key, { sig, res });
      return res;
    },
    listOrders(cursor, limit = 2) {
      const idx = cursor ? orders.findIndex((o) => o.id === cursor) : -1;
      const start = idx >= 0 ? idx + 1 : 0;
      const items = orders.slice(start, start + limit);
      const nextCursor = start + limit < orders.length ? items[items.length - 1].id : null;
      return { items, nextCursor };
    },
  };
}
