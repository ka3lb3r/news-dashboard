import BookmarkButton from './BookmarkButton.jsx';
import { relativeTime } from '../lib/time.js';

const CATEGORY_LABELS = { markets: 'Markets', tech: 'Tech', politics: 'Politics' };

export default function ArticleCard({ article, showCategory = false }) {
  const { title, url, source, publishedAt, summary, category, score, comments } = article;

  return (
    <article className="article-card">
      <div className="article-main">
        <a className="article-title" href={url} target="_blank" rel="noopener noreferrer">
          {title}
        </a>
        {summary && <p className="article-summary">{summary}</p>}
        <div className="article-meta">
          {showCategory && category && (
            <span className="badge badge-category">{CATEGORY_LABELS[category] || category}</span>
          )}
          <span className="article-source">{source}</span>
          {publishedAt && (
            <>
              <span className="dot">·</span>
              <time dateTime={publishedAt}>{relativeTime(publishedAt)}</time>
            </>
          )}
          {typeof score === 'number' && (
            <>
              <span className="dot">·</span>
              <span className="hn-score">▲ {score}</span>
            </>
          )}
          {typeof comments === 'number' && comments > 0 && (
            <>
              <span className="dot">·</span>
              <span className="hn-comments">{comments} comments</span>
            </>
          )}
        </div>
      </div>
      <BookmarkButton article={article} />
    </article>
  );
}
