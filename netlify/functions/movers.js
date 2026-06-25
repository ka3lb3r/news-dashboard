// GET /api/movers
// Top gainers and losers for the day via Yahoo's predefined screener.
import { movers } from './_lib/yahoo.js';
import { withCache } from './_lib/cache.js';
import { jsonResponse } from './_lib/http.js';

const TTL_MS = 5 * 60 * 1000;

export const handler = async () => {
  try {
    const data = await withCache('movers', TTL_MS, () => movers());
    return jsonResponse(data, { maxAge: 300 });
  } catch (err) {
    return jsonResponse(
      { gainers: [], losers: [], error: String(err?.message || err), fetchedAt: new Date().toISOString() },
      { status: 200, maxAge: 60 },
    );
  }
};
