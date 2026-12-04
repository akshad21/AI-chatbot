// utils/cache.js

const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

const cache = new Map();

export function getCache(key) {
  const item = cache.get(key);

  if (!item) return null;

  // Remove expired cache
  if (Date.now() - item.createdAt > CACHE_TTL) {
    cache.delete(key);
    return null;
  }

  item.hits++;

  return item.data;
}

export function setCache(key, data) {
  cache.set(key, {
    data,
    createdAt: Date.now(),
    hits: 1,
  });
}

export function clearCache() {
  cache.clear();
}

export function getCacheStats() {
  return {
    totalItems: cache.size,
    keys: [...cache.keys()],
  };
}