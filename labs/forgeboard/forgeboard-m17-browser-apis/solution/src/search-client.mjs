export function createSearchClient(fetcher, onRender) {
  let latestId = 0;
  let controller = null;
  return async (query) => {
    controller?.abort();
    controller = new AbortController();
    const requestId = ++latestId;
    const res = await fetcher(query, controller.signal);
    if (requestId === latestId && !controller.signal.aborted) {
      onRender(res);
    }
  };
}

export function safeStorageWrite(storage, key, value) {
  try {
    storage.setItem(key, value);
    return { ok: true, evicted: false };
  } catch (err) {
    if (err && err.name === "QuotaExceededError") {
      storage.removeItem("cache:stale");
      try {
        storage.setItem(key, value);
        return { ok: true, evicted: true };
      } catch {
        return { ok: false, evicted: true };
      }
    }
    throw err;
  }
}
