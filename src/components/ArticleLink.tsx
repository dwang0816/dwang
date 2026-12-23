import { Link } from 'react-router-dom';
import type { Article } from '../data/writing';

/** An essay's title: stays in the tab for pages on this site, opens a new one for the rest. */
export default function ArticleLink({ article, className }: { article: Article; className?: string }) {
  if (article.url.startsWith('/')) {
    return (
      <Link to={article.url} className={className}>
        {article.title}
      </Link>
    );
  }
  return (
    <a href={article.url} target="_blank" rel="noopener noreferrer" className={className}>
      {article.title}
    </a>
  );
}
