import Movers from './Movers.jsx';
import Watchlist from './Watchlist.jsx';
import ArticleList from '../ArticleList.jsx';

export default function MarketsTab({ feed, movers, quotes }) {
  const articles = feed.data?.articles || [];
  const loading = feed.loading && !feed.data;

  return (
    <div className="markets-tab">
      <div className="markets-top">
        <Movers movers={movers} />
        <Watchlist quotes={quotes} />
      </div>
      <section className="panel">
        <h3 className="section-title">Market news</h3>
        {loading ? (
          <p className="empty">Loading headlines…</p>
        ) : (
          <ArticleList articles={articles} emptyText="No market headlines right now." />
        )}
      </section>
    </div>
  );
}
