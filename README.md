# Personal News Dashboard

A single-user news dashboard — **Markets**, **Tech**, **Politics** — with keyword
search, saved articles, an editable ticker watchlist, and interval auto-refresh.
Always dark. React + Vite frontend; Netlify serverless functions fetch and parse
all feeds server-side (no browser CORS issues). **Free to run — no API keys, no
credit card.**

## Prerequisite

**Node.js 18+** (includes npm). Netlify Functions run on Node 18.
Install the LTS from <https://nodejs.org> or:

```powershell
winget install OpenJS.NodeJS.LTS
```

Then **reopen your terminal** so `node` / `npm` are on the PATH.

## Run locally

```powershell
cd "C:\Users\jackkaelber\Claude Code\news-dashboard"
npm install
npm start            # = `netlify dev`: Vite + functions on one origin (http://localhost:8888)
```

Open the URL `netlify dev` prints (default <http://localhost:8888>). The frontend
calls `/api/*`, which the Netlify dev server maps to the functions.

> `npm run dev` runs only the frontend (Vite, port 5173) and proxies `/api` to
> `:8888`, so prefer `npm start` to get the functions too. (`npx netlify dev`
> works the same as `npm start`.)

### Check the functions directly

```powershell
curl "http://localhost:8888/api/feeds?category=tech"
curl "http://localhost:8888/api/quotes?symbols=KTOS,VOO"
curl "http://localhost:8888/api/movers"
curl "http://localhost:8888/api/hackernews"
```

## Build & deploy (free)

```powershell
npm run build        # outputs dist/
```

Deploy either way — no env vars or secrets needed:

- **Git-based (recommended):** push to GitHub, then "Add new site → Import" on
  <https://app.netlify.com>. Netlify reads `netlify.toml` and auto-builds on every push.
- **CLI:** `npx netlify deploy --prod`.

## Data sources (all free, no auth)

| Section | Sources |
|---|---|
| Markets — movers | Yahoo Finance predefined screener (`day_gainers` / `day_losers`) |
| Markets — watchlist | Yahoo Finance chart endpoint (`v8/finance/chart/{symbol}`) |
| Markets — news | Yahoo Finance headline RSS + Google News (Reuters / Bloomberg) |
| Tech | The Verge + Ars Technica RSS + official Hacker News API |
| Politics | BBC politics RSS + Google News (Reuters / AP) |

Prices are **delayed / end-of-day** — by design (reliability over freshness).

## How it stays free & reliable

- Functions cache results in-process (warm container) and send
  `Cache-Control` so Netlify's CDN edge-caches responses — invocations stay far
  under the free tier.
- Every source is wrapped so one failing feed degrades gracefully instead of
  breaking the page.
- Yahoo's endpoints are unofficial: the functions send a browser `User-Agent`,
  use the most stable endpoints, and fall back to a crumb/cookie flow for the
  screener if needed.

## Project layout

```
netlify/functions/   serverless feed/quote fetchers (+ shared _lib helpers)
src/                 React app (components, hooks, context, styles)
netlify.toml         build config + /api/* redirect
```
