import { useAppStore } from '../context/AppStore.jsx';

export default function BookmarkButton({ article }) {
  const { isBookmarked, toggleBookmark } = useAppStore();
  const saved = isBookmarked(article.id);
  return (
    <button
      type="button"
      className={`bookmark-btn${saved ? ' is-saved' : ''}`}
      onClick={() => toggleBookmark(article)}
      aria-pressed={saved}
      aria-label={saved ? 'Remove bookmark' : 'Save article'}
      title={saved ? 'Saved — click to remove' : 'Save for later'}
    >
      {saved ? '★' : '☆'}
    </button>
  );
}
