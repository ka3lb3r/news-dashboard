// Shared HTTP helpers for the serverless functions.
// Yahoo and some RSS hosts reject requests without a browser-like User-Agent,
// so every outbound fetch goes through fetchWithUA.

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
  '(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

export async function fetchWithUA(url, opts = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), opts.timeoutMs ?? 12000);
  try {
    return await fetch(url, {
      ...opts,
      signal: controller.signal,
      headers: {
        'User-Agent': UA,
        Accept: '*/*',
        'Accept-Language': 'en-US,en;q=0.9',
        ...(opts.headers || {}),
      },
    });
  } finally {
    clearTimeout(timeout);
  }
}

// Standard JSON response with CDN cache headers so Netlify edge-caches results
// and function invocations stay well under the free tier.
export function jsonResponse(body, { status = 200, maxAge = 300, swr = 600 } = {}) {
  return {
    statusCode: status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': `public, max-age=${maxAge}, stale-while-revalidate=${swr}`,
      'Access-Control-Allow-Origin': '*',
    },
    body: JSON.stringify(body),
  };
}
