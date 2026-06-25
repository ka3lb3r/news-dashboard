// Feed sources per category. Reuters, Bloomberg, and AP no longer publish
// reliable public RSS, so we proxy them through Google News search (filtered by
// site:) which returns those exact publishers' headlines with no key. Everything
// else uses the publisher's native RSS. Hacker News is fetched by its own
// function and merged into Tech on the client.

function googleNews(query) {
  const q = encodeURIComponent(query);
  return `https://news.google.com/rss/search?q=${q}&hl=en-US&gl=US&ceid=US:en`;
}

export const FEEDS = {
  markets: [
    {
      source: 'Yahoo Finance',
      url: 'https://feeds.finance.yahoo.com/rss/2.0/headline?s=SPY,QQQ,DIA&region=US&lang=en-US',
    },
    {
      source: 'Reuters / Bloomberg (Google News)',
      url: googleNews('(site:reuters.com OR site:bloomberg.com) (markets OR stocks OR economy) when:1d'),
    },
  ],
  politics: [
    {
      source: 'BBC',
      url: 'https://feeds.bbci.co.uk/news/politics/rss.xml',
    },
    {
      source: 'Reuters / AP (Google News)',
      url: googleNews('(site:reuters.com OR site:apnews.com) politics when:1d'),
    },
  ],
  tech: [
    { source: 'The Verge', url: 'https://www.theverge.com/rss/index.xml' },
    { source: 'Ars Technica', url: 'https://feeds.arstechnica.com/arstechnica/index' },
  ],
};
