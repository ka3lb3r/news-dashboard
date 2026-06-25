import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage.js';

// App-wide state: saved articles + ticker watchlist (both persisted to
// localStorage) and the transient keyword search query.
const AppStoreContext = createContext(null);

const DEFAULT_WATCHLIST = ['VOO', 'KTOS'];

export function AppStoreProvider({ children }) {
  const [bookmarks, setBookmarks] = useLocalStorage('nd:bookmarks', []);
  const [watchlist, setWatchlist] = useLocalStorage('nd:watchlist', DEFAULT_WATCHLIST);
  const [searchQuery, setSearchQuery] = useState('');

  const isBookmarked = useCallback((id) => bookmarks.some((b) => b.id === id), [bookmarks]);

  const toggleBookmark = useCallback(
    (article) => {
      setBookmarks((prev) =>
        prev.some((b) => b.id === article.id)
          ? prev.filter((b) => b.id !== article.id)
          : [{ ...article, savedAt: Date.now() }, ...prev],
      );
    },
    [setBookmarks],
  );

  const addTicker = useCallback(
    (raw) => {
      const sym = String(raw || '').trim().toUpperCase();
      if (!sym) return;
      setWatchlist((prev) => (prev.includes(sym) ? prev : [...prev, sym]));
    },
    [setWatchlist],
  );

  const removeTicker = useCallback(
    (sym) => setWatchlist((prev) => prev.filter((t) => t !== sym)),
    [setWatchlist],
  );

  const value = useMemo(
    () => ({
      bookmarks,
      isBookmarked,
      toggleBookmark,
      watchlist,
      addTicker,
      removeTicker,
      searchQuery,
      setSearchQuery,
    }),
    [bookmarks, isBookmarked, toggleBookmark, watchlist, addTicker, removeTicker, searchQuery],
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error('useAppStore must be used within AppStoreProvider');
  return ctx;
}
