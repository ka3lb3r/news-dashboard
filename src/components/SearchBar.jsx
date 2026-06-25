import { useAppStore } from '../context/AppStore.jsx';

export default function SearchBar() {
  const { searchQuery, setSearchQuery } = useAppStore();
  return (
    <div className="searchbar">
      <span className="searchbar-icon" aria-hidden="true">⌕</span>
      <input
        type="search"
        className="searchbar-input"
        placeholder="Search all headlines…"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        aria-label="Search all headlines"
      />
      {searchQuery && (
        <button
          type="button"
          className="searchbar-clear"
          onClick={() => setSearchQuery('')}
          aria-label="Clear search"
        >
          ×
        </button>
      )}
    </div>
  );
}
