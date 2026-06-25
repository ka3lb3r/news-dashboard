// Yahoo Finance access — no API key. Two endpoints:
//   * chart  (v8/finance/chart/{symbol})  -> watchlist quotes (most stable, no crumb)
//   * screener (predefined day_gainers/day_losers) -> biggest movers
// The screener usually works directly; if Yahoo returns 401/403 we fall back to
// the cookie + crumb flow. All requests go through fetchWithUA (browser UA).
import { fetchWithUA } from './http.js';

const Q = 'https://query1.finance.yahoo.com';

// --- Watchlist quote via the chart endpoint -------------------------------
export async function chartQuote(symbol) {
  try {
    const url = `${Q}/v8/finance/chart/${encodeURIComponent(symbol)}?range=1d&interval=1d`;
    const res = await fetchWithUA(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const result = data?.chart?.result?.[0];
    const meta = result?.meta;
    if (!meta || typeof meta.regularMarketPrice !== 'number') throw new Error('no price data');

    const price = meta.regularMarketPrice;
    const prev = meta.chartPreviousClose ?? meta.previousClose ?? null;
    const changePct = prev ? ((price - prev) / prev) * 100 : null;

    return {
      symbol,
      ok: true,
      name: meta.shortName || meta.longName || symbol,
      price,
      previousClose: prev,
      changePct,
      currency: meta.currency || 'USD',
      marketState: meta.marketState || null,
    };
  } catch (err) {
    return { symbol, ok: false, error: String(err?.message || err) };
  }
}

// --- Biggest movers via predefined screener -------------------------------
export async function movers() {
  const [gainers, losers] = await Promise.all([
    screener('day_gainers'),
    screener('day_losers'),
  ]);
  return { gainers, losers, fetchedAt: new Date().toISOString() };
}

async function screener(scrId, count = 15) {
  const base = `${Q}/v1/finance/screener/predefined/saved?count=${count}&scrIds=${scrId}`;

  let res = await fetchWithUA(base);
  if (res.status === 401 || res.status === 403) {
    const { crumb, cookie } = await getCrumb();
    if (crumb) {
      const url = `${base}&crumb=${encodeURIComponent(crumb)}`;
      res = await fetchWithUA(url, { headers: cookie ? { Cookie: cookie } : {} });
    }
  }
  if (!res.ok) throw new Error(`screener ${scrId}: HTTP ${res.status}`);

  const data = await res.json();
  const quotes = data?.finance?.result?.[0]?.quotes || [];
  return quotes.map((q) => ({
    symbol: q.symbol,
    name: q.shortName || q.longName || q.symbol,
    price: q.regularMarketPrice ?? null,
    changePct: q.regularMarketChangePercent ?? null,
    currency: q.currency || 'USD',
  }));
}

// Best-effort cookie + crumb (cached ~30 min). Primary path is the direct call.
let crumbCache = null;
async function getCrumb() {
  if (crumbCache && Date.now() < crumbCache.expires) return crumbCache;
  try {
    const seed = await fetchWithUA('https://finance.yahoo.com/');
    const cookie = readCookie(seed);
    const crumbRes = await fetchWithUA(`${Q}/v1/test/getcrumb`, {
      headers: cookie ? { Cookie: cookie } : {},
    });
    const crumb = (await crumbRes.text()).trim();
    crumbCache = { crumb, cookie, expires: Date.now() + 30 * 60 * 1000 };
  } catch {
    crumbCache = { crumb: null, cookie: null, expires: Date.now() + 60 * 1000 };
  }
  return crumbCache;
}

function readCookie(res) {
  // Node 18 undici exposes getSetCookie(); fall back to the combined header.
  const list = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : null;
  const raw = list && list.length ? list : [res.headers.get('set-cookie') || ''];
  return raw
    .map((c) => c.split(';')[0])
    .filter(Boolean)
    .join('; ');
}
