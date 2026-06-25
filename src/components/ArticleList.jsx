import ArticleCard from './ArticleCard.jsx';

export default function ArticleList({ articles, showCategory = false, emptyText = 'Nothing here yet.' }) {
  if (!articles || articles.length === 0) {
    return <p className="empty">{emptyText}</p>;
  }
  return (
    <div className="article-list">
      {articles.map((a) => (
        <ArticleCard key={a.id} article={a} showCategory={showCategory} />
      ))}
    </div>
  );
}
