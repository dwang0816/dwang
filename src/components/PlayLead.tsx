import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { categories, type Project } from '../data/projects';
import '../pages/Worlds.css';

/** The newest Play project, shown large with pictures. Shares the Worlds card's look. */
export default function PlayLead({ project: p }: { project: Project }) {
  const { cover, strip } = p.pictures!;
  const to = p.url!;
  return (
    <article className="panel world-card play-lead" style={{ '--world': categories[p.category].color } as CSSProperties}>
      <Link to={to} className="world-cover" tabIndex={-1} aria-hidden="true">
        <img src={cover.src} width={cover.width} height={cover.height} alt="" fetchPriority="high" />
      </Link>
      <div className="world-card-text">
        <div>
          <h2>
            <Link to={to}>{p.name}</Link>
          </h2>
          <p>{p.blurb}</p>
        </div>
        <span className="world-meta mono">
          Newest · {p.year} · {p.stack.join(' + ')}
        </span>
      </div>
      <ul className="world-strip">
        {strip.map((s) => (
          <li key={s.src}>
            <Link to={to + (s.hash ?? '')}>
              <img src={s.src} width={s.width} height={s.height} alt={s.alt} loading="lazy" decoding="async" />
            </Link>
          </li>
        ))}
      </ul>
    </article>
  );
}
