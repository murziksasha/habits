export function createSearchClient(fetcher, onRender) {
  return async (query) => {
    const res = await fetcher(query, undefined);
    onRender(res);
  };
}

export function safeStorageWrite(storage, key, value) {
  storage.setItem(key, value);
  return { ok: true, evicted: false };
}
