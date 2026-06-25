import { useMemo } from 'react';
import ArticleList from '../ArticleList.jsx';

export default function TechTab({ feed, hn }) {
  const merged = useMemo(() => {
    const rss = feed.data?.articles || [];
    const stories = hn.data?.stories || [];
    return [...rss, ...stories].sort(
      (a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''),
    );
  }, [feed.data, hn.data]);

  const loading = feed.loading && !feed.data && hn.loading && !hn.data;

  return (
    <section className="panel">
      <h3 className="section-title">
        Tech headlines <span className="muted">· RSS + Hacker News</span>
      </h3>
      {loading ? (
        <p className="empty">Loading headlines…</p>
      ) : (
        <ArticleList articles={merged} emptyText="No tech headlines right now." />
      )}
    </section>
  );
}
