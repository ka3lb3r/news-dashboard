import { useAppStore } from '../context/AppStore.jsx';
import ArticleList from './ArticleList.jsx';

// Slide-over drawer listing bookmarked articles across all sections.
export default function SavedPanel({ onClose }) {
  const { bookmarks } = useAppStore();
  return (
    <div className="drawer-overlay" onClick={onClose}>
      <aside
        className="drawer"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Saved articles"
      >
        <div className="drawer-header">
          <h2 className="section-title">★ Saved <span className="muted">· {bookmarks.length}</span></h2>
          <button type="button" className="drawer-close" onClick={onClose} aria-label="Close saved panel">
            ×
          </button>
        </div>
        <div className="drawer-body">
          <ArticleList
            articles={bookmarks}
            showCategory
            emptyText="No saved articles yet. Tap ☆ on any headline to save it."
          />
        </div>
      </aside>
    </div>
  );
}
