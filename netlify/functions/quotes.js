// GET /api/quotes?symbols=KTOS,VOO
// Returns delayed price + today's % change per symbol via Yahoo's chart endpoint.
import { chartQuote } from './_lib/yahoo.js';
import { withCache } from './_lib/cache.js';
import { jsonResponse } from './_lib/http.js';

const TTL_MS = 2 * 60 * 1000;
const MAX_SYMBOLS = 50;
const VALID = /^[A-Z][A-Z.\-^=]{0,11}$/; // tickers, indices (^GSPC), pairs (EURUSD=X)

export const handler = async (event) => {
  const raw = (event.queryStringParameters?.symbols || '').toUpperCase();
  const symbols = [
    ...new Set(
      raw
        .split(',')
        .map((s) => s.trim())
        .filter((s) => VALID.test(s)),
    ),
  ].slice(0, MAX_SYMBOLS);

  if (symbols.length === 0) {
    return jsonResponse({ quotes: [], fetchedAt: new Date().toISOString() }, { maxAge: 0 });
  }

  const data = await withCache(`quotes:${symbols.join(',')}`, TTL_MS, async () => {
    const quotes = await Promise.all(symbols.map((s) => chartQuote(s)));
    return { quotes, fetchedAt: new Date().toISOString() };
  });

  return jsonResponse(data, { maxAge: 60 });
};
