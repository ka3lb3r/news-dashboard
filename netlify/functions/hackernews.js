// GET /api/hackernews
// Top ~30 Hacker News stories via the official Firebase API.
import { fetchWithUA, jsonResponse } from './_lib/http.js';
import { withCache } from './_lib/cache.js';

const TTL_MS = 5 * 60 * 1000;
const COUNT = 30;
const HN = 'https://hacker-news.firebaseio.com/v0';

export const handler = async () => {
  try {
    const data = await withCache('hackernews', TTL_MS, async () => {
      const topRes = await fetchWithUA(`${HN}/topstories.json`);
      if (!topRes.ok) throw new Error(`topstories HTTP ${topRes.status}`);
      const ids = (await topRes.json()).slice(0, COUNT);

      const items = await Promise.all(ids.map((id) => fetchItem(id)));
      return { stories: items.filter(Boolean), fetchedAt: new Date().toISOString() };
    });
    return jsonResponse(data, { maxAge: 300 });
  } catch (err) {
    return jsonResponse(
      { stories: [], error: String(err?.message || err), fetchedAt: new Date().toISOString() },
      { status: 200, maxAge: 60 },
    );
  }
};

async function fetchItem(id) {
  try {
    const res = await fetchWithUA(`${HN}/item/${id}.json`);
    const it = await res.json();
    if (!it || it.type !== 'story' || !it.title) return null;
    return {
      id: `hn-${it.id}`,
      title: it.title,
      url: it.url || `https://news.ycombinator.com/item?id=${it.id}`,
      source: 'Hacker News',
      score: it.score ?? 0,
      by: it.by || '',
      comments: it.descendants ?? 0,
      hnUrl: `https://news.ycombinator.com/item?id=${it.id}`,
      publishedAt: it.time ? new Date(it.time * 1000).toISOString() : null,
      category: 'tech',
    };
  } catch {
    return null;
  }
}
