import ArticleList from '../ArticleList.jsx';

export default function PoliticsTab({ feed }) {
  const articles = feed.data?.articles || [];
  const loading = feed.loading && !feed.data;

  return (
    <section className="panel">
      <h3 className="section-title">Politics headlines</h3>
      {loading ? (
        <p className="empty">Loading headlines…</p>
      ) : (
        <ArticleList articles={articles} emptyText="No political headlines right now." />
      )}
    </section>
  );
}
