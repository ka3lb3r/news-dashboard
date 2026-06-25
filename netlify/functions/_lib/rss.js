// RSS/Atom fetching + normalization into a single article shape used everywhere:
//   { id, title, url, source, publishedAt, summary, category }
import Parser from 'rss-parser';
import { fetchWithUA } from './http.js';

const parser = new Parser();

export async function fetchFeed({ source, url, category }) {
  const res = await fetchWithUA(url, {
    headers: { Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*' },
  });
  if (!res.ok) throw new Error(`${source}: HTTP ${res.status}`);
  const xml = await res.text();
  const feed = await parser.parseString(xml);
  const isGoogle = /google news/i.test(source);
  return (feed.items || [])
    .map((item) => normalize(item, source, category, isGoogle))
    .filter((a) => a.title && a.url);
}

function normalize(item, source, category, isGoogle) {
  const url = item.link || item.guid || '';
  let title = decodeEntities((item.title || '').trim());
  let displaySource = source;

  // Google News titles are "Headline - Publisher" — split out the real publisher.
  if (isGoogle) {
    const idx = title.lastIndexOf(' - ');
    if (idx > 0) {
      displaySource = title.slice(idx + 3).trim();
      title = title.slice(0, idx).trim();
    }
  }

  const published = item.isoDate || item.pubDate || null;
  const summary = stripHtml(item.contentSnippet || item.summary || item.content || '');

  return {
    id: url || `${source}:${title}`,
    title,
    url,
    source: displaySource,
    publishedAt: published ? safeIso(published) : null,
    summary: summary.slice(0, 240),
    category,
  };
}

function safeIso(value) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function fromCodePoint(n) {
  try {
    return Number.isFinite(n) ? String.fromCodePoint(n) : '';
  } catch {
    return '';
  }
}

// Decode the HTML entities feeds commonly leave in titles/summaries, including
// numeric (&#8217;) and hex (&#x2019;) forms. &amp; is decoded last so we don't
// re-interpret an already-decoded ampersand.
function decodeEntities(s) {
  return String(s)
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => fromCodePoint(parseInt(d, 10)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function stripHtml(s) {
  return decodeEntities(String(s).replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}
