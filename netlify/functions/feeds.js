// GET /api/feeds?category=markets|tech|politics
// Fetches all configured feeds for the category in parallel, normalizes,
// de-dupes, sorts newest-first, and caps the list. Per-source failures are
// reported in `errors[]` instead of failing the whole response.
import { FEEDS } from './_lib/feeds-config.js';
import { fetchFeed } from './_lib/rss.js';
import { withCache } from './_lib/cache.js';
import { jsonResponse } from './_lib/http.js';

const TTL_MS = 5 * 60 * 1000;
const MAX_ARTICLES = 60;

export const handler = async (event) => {
  const category = (event.queryStringParameters?.category || '').toLowerCase();
  const sources = FEEDS[category];
  if (!sources) {
    return jsonResponse(
      { error: 'unknown category', valid: Object.keys(FEEDS) },
      { status: 400, maxAge: 0 },
    );
  }

  try {
    const data = await withCache(`feeds:${category}`, TTL_MS, async () => {
      const settled = await Promise.allSettled(
        sources.map((s) => fetchFeed({ ...s, category })),
      );
      const articles = [];
      const errors = [];
      settled.forEach((r, i) => {
        if (r.status === 'fulfilled') articles.push(...r.value);
        else errors.push({ source: sources[i].source, message: String(r.reason?.message || r.reason) });
      });
      const deduped = dedupe(articles).sort(
        (a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''),
      );
      return {
        category,
        articles: deduped.slice(0, MAX_ARTICLES),
        errors,
        fetchedAt: new Date().toISOString(),
      };
    });
    return jsonResponse(data, { maxAge: 300 });
  } catch (err) {
    return jsonResponse(
      { category, articles: [], errors: [{ message: String(err?.message || err) }], fetchedAt: new Date().toISOString() },
      { status: 200, maxAge: 60 },
    );
  }
};

function dedupe(articles) {
  const seen = new Set();
  const out = [];
  for (const a of articles) {
    const key = (a.url || a.title).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(a);
  }
  return out;
}
