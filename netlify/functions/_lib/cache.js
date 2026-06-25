// Light in-memory TTL cache. Netlify keeps a warm container alive between
// invocations, so this short-circuits repeat work for the TTL window. The
// `lastGood` map lets us serve the last successful payload if a refresh fails,
// keeping the dashboard resilient when an upstream source is briefly down.

const fresh = new Map(); // key -> { value, expires }
const lastGood = new Map(); // key -> value (kept until overwritten)

export function getCached(key) {
  const hit = fresh.get(key);
  if (hit && Date.now() < hit.expires) return hit.value;
  return null;
}

export async function withCache(key, ttlMs, producer) {
  const hit = getCached(key);
  if (hit) return hit;
  try {
    const value = await producer();
    fresh.set(key, { value, expires: Date.now() + ttlMs });
    lastGood.set(key, value);
    return value;
  } catch (err) {
    if (lastGood.has(key)) return lastGood.get(key); // serve stale rather than fail
    throw err;
  }
}
