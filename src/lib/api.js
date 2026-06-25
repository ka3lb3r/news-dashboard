// Thin wrappers around the Netlify functions. The frontend only ever calls
// /api/* — netlify.toml maps that to /.netlify/functions/*.

async function getJson(path) {
  const res = await fetch(path, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`${path} → HTTP ${res.status}`);
  return res.json();
}

export const fetchFeeds = (category) =>
  getJson(`/api/feeds?category=${encodeURIComponent(category)}`);

export const fetchMovers = () => getJson('/api/movers');

export const fetchHackerNews = () => getJson('/api/hackernews');

export const fetchQuotes = (symbols) =>
  getJson(`/api/quotes?symbols=${encodeURIComponent(symbols.join(','))}`);
