export function problemDetails(status, title, detail, instance) {
  return { status, headers: {}, body: { message: detail } };
}

export function createOrdersApi() {
  const orders = [];
  return {
    createOrder(_key, _payload) {
      return { status: 201, headers: {}, body: { id: "ord_todo" } };
    },
    listOrders(_cursor, _limit = 2) {
      return { items: orders, nextCursor: null };
    },
  };
}
