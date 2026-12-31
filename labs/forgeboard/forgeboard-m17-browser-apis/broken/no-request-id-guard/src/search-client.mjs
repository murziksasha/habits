export function createSearchClient(fetcher, onRender) {
  let controller = null;
  return async (query) => {
    controller?.abort();
    controller = new AbortController();
    const res = await fetcher(query, controller.signal);
    onRender(res);
  };
}
export function safeStorageWrite(storage, key, value) {
  try {
    storage.setItem(key, value);
    return { ok: true, evicted: false };
  } catch (err) {
    if (err && err.name === "QuotaExceededError") {
      storage.removeItem("cache:stale");
      storage.setItem(key, value);
      return { ok: true, evicted: true };
    }
    throw err;
  }
}
