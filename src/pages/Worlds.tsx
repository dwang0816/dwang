import { Link } from 'react-router-dom';
import { allShots, shotSet, shotSize, shotSrc, worlds } from '../data/worlds';
import './Worlds.css';

export default function Worlds() {
  return (
    <div className="page">
      <div className="page-head worlds-head">
        <h1>Worlds</h1>
        <p>
          I've had vivid dreams since I was a child. As an adult, I've built the skills to bring out their details, and
          this page is where I give shape to the images in my mind.
        </p>
        <p>
          I practice it routinely because it drives my creativity. Through making art, I see a path to learning about the
          world we live in.
        </p>
      </div>

      <div className="worlds">
        {worlds.map((w, i) => {
          const cover = allShots(w).find((s) => s.id === w.cover)!;
          const to = `/worlds/${w.slug}`;
          return (
            <article
              key={w.slug}
              className="panel world-card"
              style={{ '--world': w.accent } as React.CSSProperties}
            >
              <Link to={to} className="world-cover" tabIndex={-1} aria-hidden="true">
                <img
                  src={shotSrc(w, cover.id, 1920)}
                  srcSet={shotSet(w, cover)}
                  sizes="(max-width: 1180px) 100vw, 1120px"
                  {...shotSize(cover)}
                  alt=""
                  fetchPriority={i === 0 ? 'high' : undefined}
                  loading={i === 0 ? undefined : 'lazy'}
                />
              </Link>
              <div className="world-card-text">
                <div>
                  <h2>
                    <Link to={to}>{w.name}</Link>
                  </h2>
                  <p>{w.line}</p>
                </div>
                <span className="world-meta mono">
                  {w.year} · {w.tools.join(' + ')} · {allShots(w).length} pictures
                </span>
              </div>
              <ul className="world-strip">
                {w.strip.map((id) => (
                  <li key={id}>
                    <Link to={`${to}#${id}`}>
                      <img
                        src={shotSrc(w, id, 960)}
                        width={960}
                        height={540}
                        loading="lazy"
                        alt={allShots(w).find((s) => s.id === id)!.title}
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </div>
  );
}
