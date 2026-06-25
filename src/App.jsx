import { useMemo, useState } from 'react';
import { useAppStore } from './context/AppStore.jsx';
import { usePolling } from './hooks/usePolling.js';
import { fetchFeeds, fetchMovers, fetchHackerNews, fetchQuotes } from './lib/api.js';
import SearchBar from './components/SearchBar.jsx';
import TabBar from './components/TabBar.jsx';
import LastUpdated from './components/LastUpdated.jsx';
import SavedPanel from './components/SavedPanel.jsx';
import ArticleList from './components/ArticleList.jsx';
import MarketsTab from './components/markets/MarketsTab.jsx';
import TechTab from './components/tech/TechTab.jsx';
import PoliticsTab from './components/politics/PoliticsTab.jsx';

const REFRESH_MS = 10 * 60 * 1000; // 10 minutes — reliability over freshness
const TABS = ['Markets', 'Tech', 'Politics'];

export default function App() {
  const { watchlist, searchQuery, bookmarks } = useAppStore();
  const [activeTab, setActiveTab] = useState('Markets');
  const [savedOpen, setSavedOpen] = useState(false);

  // Each source polls independently and tracks its own "last updated".
  const markets = usePolling(() => fetchFeeds('markets'), REFRESH_MS);
  const politics = usePolling(() => fetchFeeds('politics'), REFRESH_MS);
  const tech = usePolling(() => fetchFeeds('tech'), REFRESH_MS);
  const movers = usePolling(fetchMovers, REFRESH_MS);
  const hn = usePolling(fetchHackerNews, REFRESH_MS);
  const quotes = usePolling(
    () => (watchlist.length ? fetchQuotes(watchlist) : Promise.resolve({ quotes: [] })),
    REFRESH_MS,
    [watchlist.join(',')],
  );

  // Headlines from every section, for the cross-section keyword search.
  const allArticles = useMemo(
    () => [
      ...(markets.data?.articles || []),
      ...(politics.data?.articles || []),
      ...(tech.data?.articles || []),
      ...(hn.data?.stories || []),
    ],
    [markets.data, politics.data, tech.data, hn.data],
  );

  // Oldest stamp across feeds = the honest "everything is at least this fresh".
  const oldestUpdate = useMemo(() => {
    const stamps = [
      markets.lastUpdated,
      politics.lastUpdated,
      tech.lastUpdated,
      movers.lastUpdated,
      hn.lastUpdated,
    ].filter(Boolean);
    return stamps.length ? Math.min(...stamps) : null;
  }, [markets.lastUpdated, politics.lastUpdated, tech.lastUpdated, movers.lastUpdated, hn.lastUpdated]);

  const query = searchQuery.trim().toLowerCase();
  const searching = query.length > 0;

  const searchResults = useMemo(() => {
    if (!searching) return [];
    return allArticles.filter(
      (a) =>
        (a.title || '').toLowerCase().includes(query) ||
        (a.source || '').toLowerCase().includes(query) ||
        (a.summary || '').toLowerCase().includes(query),
    );
  }, [searching, query, allArticles]);

  const refreshAll = () => {
    markets.refresh();
    politics.refresh();
    tech.refresh();
    movers.refresh();
    hn.refresh();
    quotes.refresh();
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark">◆</span>
          <h1 className="brand-title">The Desk</h1>
          <span className="brand-sub">personal news dashboard</span>
        </div>

        <div className="header-controls">
          <SearchBar />
          <button
            type="button"
            className={`saved-toggle${savedOpen ? ' is-active' : ''}`}
            onClick={() => setSavedOpen((v) => !v)}
            aria-pressed={savedOpen}
          >
            ★ Saved <span className="count">{bookmarks.length}</span>
          </button>
          <LastUpdated timestamp={oldestUpdate} onRefresh={refreshAll} />
        </div>
      </header>

      {!searching && <TabBar tabs={TABS} active={activeTab} onChange={setActiveTab} />}

      <main className="app-main">
        {searching ? (
          <section>
            <h2 className="section-title">
              Search results <span className="muted">· {searchResults.length} for “{searchQuery}”</span>
            </h2>
            <ArticleList articles={searchResults} showCategory emptyText="No headlines match your search." />
          </section>
        ) : (
          <>
            {activeTab === 'Markets' && <MarketsTab feed={markets} movers={movers} quotes={quotes} />}
            {activeTab === 'Tech' && <TechTab feed={tech} hn={hn} />}
            {activeTab === 'Politics' && <PoliticsTab feed={politics} />}
          </>
        )}
      </main>

      <footer className="app-footer">
        Free feeds · delayed prices · no accounts. Built with React + Netlify Functions.
      </footer>

      {savedOpen && <SavedPanel onClose={() => setSavedOpen(false)} />}
    </div>
  );
}
