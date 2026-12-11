import { Link } from 'react-router-dom';
import { byCategory, categories, categoryOrder, featured, projects } from '../data/projects';
import { articles, formatDate } from '../data/writing';
import ProjectTable from '../components/ProjectTable';
import SpotlightCarousel from '../components/SpotlightCarousel';
import { spotlights } from '../data/spotlight';
import './Home.css';

const recentWriting = [...articles].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);

const latest = [
  {
    name: 'Chasing Grails',
    url: 'https://chasing-grails.vercel.app',
    code: 'https://github.com/dwang0816/chasing-grails',
    stack: ['HTML', 'JSON'],
    what: 'Where to find trading-card product this week: drops, restocks, drawings, conventions and card shows. Rescanned twice a day.',
  },
  {
    name: 'TCG Forecast',
    url: 'https://tcg-forecast.vercel.app',
    code: 'https://github.com/dwang0816/tcg-forecast',
    stack: ['Next.js', 'Postgres'],
    what: 'Daily price movers for Pokémon, One Piece and Riftbound cards, with a score for how much to trust each move.',
  },
];

export default function Home() {
  const alsoRecent = featured().filter((p) => !latest.some((l) => l.name === p.name));

  return (
    <div className="page home">
      <section className="home-hero panel">
        <div className="home-hero-text">
          <span className="kicker">Dennis Wang · software engineer · New York City</span>
          <h1>I build websites and tools.</h1>
          <p>
            Websites for clients: small businesses, nonprofits and towns. Tools for myself, around
            mahjong, trading cards and writing. React and Next.js on the front, Postgres or Supabase
            behind, Stripe when money changes hands.
          </p>
        </div>
        <ul className="home-stats" aria-label="Projects by group">
          {categoryOrder.map((key) => (
            <li key={key} style={{ '--tag': categories[key].color } as React.CSSProperties}>
              <Link to={`/projects#${key}`}>
                <span className="home-stat-n mono">{byCategory(key).length}</span>
                <span className="home-stat-label">{categories[key].title}</span>
              </Link>
            </li>
          ))}
          <li className="home-stat-total">
            <Link to="/projects">
              <span className="home-stat-n mono">{projects.length}</span>
              <span className="home-stat-label">All projects</span>
            </Link>
          </li>
        </ul>
      </section>

      <section
        className="panel home-latest"
        style={{ '--panel-accent': 'var(--c-personal)' } as React.CSSProperties}
      >
        <div className="panel-head">
          <h2>Latest</h2>
          <span className="kicker">trading cards</span>
        </div>
        <div className="home-latest-grid">
          {latest.map((f) => (
            <article key={f.name} className="home-latest-item">
              <h3>
                <a href={f.url} target="_blank" rel="noopener noreferrer">
                  {f.name}
                </a>
              </h3>
              <p>{f.what}</p>
              <div className="home-feature-foot">
                <span className="home-feature-stack">
                  {f.stack.map((s) => (
                    <span key={s} className="tag">
                      {s}
                    </span>
                  ))}
                </span>
                <span className="home-feature-links">
                  <a href={f.url} target="_blank" rel="noopener noreferrer" className="ptable-link">
                    Site
                  </a>
                  <a href={f.code} target="_blank" rel="noopener noreferrer" className="ptable-link">
                    Source
                  </a>
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <SpotlightCarousel slides={spotlights} />

      <section className="panel home-section">
        <div className="panel-head">
          <h2>Also recent</h2>
          <span className="kicker">client and personal</span>
          <Link to="/projects" className="panel-more">
            All projects
          </Link>
        </div>
        <ProjectTable items={alsoRecent} showGroup />
      </section>

      <section className="panel home-section">
        <div className="panel-head">
          <h2>Writing</h2>
          <span className="kicker">essays</span>
          <Link to="/writing" className="panel-more">
            All writing
          </Link>
        </div>
        <ul className="home-writing">
          {recentWriting.map((a) => (
            <li key={a.url}>
              <a href={a.url} target="_blank" rel="noopener noreferrer">
                {a.title}
              </a>
              <span className="mono">
                {formatDate(a.date)} · {a.readTime} · {a.where}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
