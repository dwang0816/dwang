import { useState } from 'react';
import { Link } from 'react-router-dom';
import { byCategory, categories, categoryOrder, projects, recent } from '../data/projects';
import { articles, formatDate } from '../data/writing';
import ProjectTable from '../components/ProjectTable';
import SpotlightCarousel from '../components/SpotlightCarousel';
import { spotlights } from '../data/spotlight';
import { skills } from '../data/skills';
import './Home.css';

const recentWriting = [...articles].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);

const recentProjects = recent(25);
const PER_PAGE = 5;
const pageCount = Math.ceil(recentProjects.length / PER_PAGE);

export default function Home() {
  const [page, setPage] = useState(0);
  const shown = recentProjects.slice(page * PER_PAGE, (page + 1) * PER_PAGE);

  return (
    <div className="page home">
      <section className="home-hero panel">
        <div className="home-hero-text">
          <span className="kicker">Dennis Wang · software engineer · New York City</span>
          <h1>I build worlds and tools.</h1>
          <p>
            Worlds for fun: small 3D places and games you can step into. Tools for work: websites,
            stores and automations for small businesses, nonprofits and towns, plus a few I made for
            myself. React and Next.js on the front, Postgres or Supabase behind, Stripe when money
            changes hands.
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

      <section className="panel home-skills" aria-labelledby="home-skills-title">
        <div className="panel-head">
          <h2 id="home-skills-title">What I do now</h2>
          <span className="kicker">skills</span>
        </div>
        <ul className="home-skill-list">
          {skills.map((s) => (
            <li key={s.name} style={{ '--tag': s.color } as React.CSSProperties}>
              <h3>{s.name}</h3>
              <p>{s.line}</p>
              <span className="mono">{s.shown.join(' · ')}</span>
            </li>
          ))}
        </ul>
      </section>

      <SpotlightCarousel slides={spotlights} />

      <section className="panel home-section">
        <div className="panel-head">
          <h2>Recent</h2>
          <span className="kicker">client and personal</span>
          <Link to="/projects" className="panel-more">
            All projects
          </Link>
        </div>
        <ProjectTable items={shown} showGroup />
        {pageCount > 1 && (
          <nav className="home-pager" aria-label="Recent projects pages">
            <button
              type="button"
              className="home-pager-step"
              onClick={() => setPage(page - 1)}
              disabled={page === 0}
            >
              ← Newer
            </button>
            <ol className="home-pager-pages">
              {Array.from({ length: pageCount }, (_, i) => (
                <li key={i}>
                  <button
                    type="button"
                    className="home-pager-num mono"
                    aria-label={`Page ${i + 1}`}
                    aria-current={i === page ? 'page' : undefined}
                    onClick={() => setPage(i)}
                  >
                    {i + 1}
                  </button>
                </li>
              ))}
            </ol>
            <button
              type="button"
              className="home-pager-step"
              onClick={() => setPage(page + 1)}
              disabled={page === pageCount - 1}
            >
              Older →
            </button>
          </nav>
        )}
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
