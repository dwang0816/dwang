import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import Lightbox from '../components/Lightbox';
import WorldClips from '../components/WorldClips';
import WorldFilm from '../components/WorldFilm';
import WorldPlan from '../components/WorldPlan';
import WorldSteps, { WorldOrigin } from '../components/WorldSteps';
import WorldStory from '../components/WorldStory';
import { allShots, shotSet, shotSize, shotSrc, worlds, type World as WorldData } from '../data/worlds';
import { worldMeta } from '../data/pages';
import { applyMeta } from '../layout/applyMeta';
import './Worlds.css';

const behavior = (): ScrollBehavior =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

const scrollToId = (id: string, how: ScrollBehavior, block: ScrollLogicalPosition) =>
  document.getElementById(id)?.scrollIntoView({ behavior: how, block });

function WorldView({ world }: { world: WorldData }) {
  const { hash } = useLocation();
  const [levelId, setLevelId] = useState(world.levels[0].id);
  useEffect(() => applyMeta(worldMeta(world)), [world]);
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const gallery = useRef<HTMLDivElement>(null);

  const numbers = useMemo(() => new Map(allShots(world).map((s, i) => [s.id, i + 1])), [world]);
  const level = world.levels.find((l) => l.id === levelId)!;
  const cover = allShots(world).find((s) => s.id === world.cover)!;
  const hasPlan = world.levels.some((l) => l.plan);

  // Links can point at one picture, such as /worlds/komorebi-house#desk.
  useEffect(() => {
    if (hash) scrollToId(hash.slice(1), 'auto', 'center');
  }, [hash]);

  // The plan follows whichever floor is being read.
  useEffect(() => {
    const sections = gallery.current?.querySelectorAll<HTMLElement>('section[data-level]');
    if (!sections) return;
    const watch = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setLevelId((e.target as HTMLElement).dataset.level!);
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((s) => watch.observe(s));
    return () => watch.disconnect();
  }, [world]);

  const close = useCallback(() => {
    // Leave the reader beside the last picture they looked at.
    if (open) scrollToId(open, 'auto', 'center');
    setOpen(null);
  }, [open]);

  return (
    <div className="page world" style={{ '--world': world.accent } as React.CSSProperties}>
      <header className="world-hero panel">
        <img
          src={shotSrc(world, cover.id, 1920)}
          srcSet={shotSet(world, cover)}
          sizes="(max-width: 1180px) 100vw, 1120px"
          {...shotSize(cover)}
          alt={cover.alt}
          fetchPriority="high"
        />
        <div className="world-hero-text">
          <div className="world-hero-title">
            <Link to="/worlds" className="world-back mono">
              ← Worlds
            </Link>
            <h1>{world.name}</h1>
            <p className="world-line">{world.line}</p>
            {world.play && (
              <a className="world-play" href={world.play} target="_blank" rel="noopener noreferrer">
                {world.playLabel ?? 'Walk around it'}
              </a>
            )}
          </div>
          <div className="world-about">
            {world.about.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
        <dl className="world-facts">
          {world.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd className="mono">{f.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <WorldOrigin world={world} />
      <WorldFilm world={world} />
      <WorldSteps world={world} />
      <WorldClips world={world} />
      <WorldStory world={world} />

      <div className={hasPlan ? 'world-body' : 'world-body no-plan'}>
        {hasPlan && (
          <aside className="panel world-plan">
            <div className="world-levels" role="group" aria-label="Jump to a part">
              {world.levels.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  aria-current={l.id === levelId ? 'true' : undefined}
                  onClick={() => {
                    setLevelId(l.id);
                    scrollToId(`level-${l.id}`, behavior(), 'start');
                  }}
                >
                  {l.title}
                </button>
              ))}
            </div>
            <WorldPlan
              level={level}
              firstNumber={numbers.get(level.shots[0].id)!}
              active={active}
              onActive={setActive}
              onPick={(id) => {
                setActive(id);
                scrollToId(id, behavior(), 'center');
              }}
            />
            <p className="world-plan-note">Each number is where a picture was taken.</p>
          </aside>
        )}

        <div className="world-gallery" ref={gallery}>
          {world.levels.map((l) => (
            <section key={l.id} id={`level-${l.id}`} data-level={l.id} aria-labelledby={`${l.id}-title`}>
              <h2 id={`${l.id}-title`}>{l.title}</h2>
              <ol className="world-shots" start={numbers.get(l.shots[0].id)}>
                {l.shots.map((s) => (
                  <li
                    key={s.id}
                    id={s.id}
                    className={s.id === active ? 'is-active' : undefined}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(s.id)}
                    onPointerLeave={() => setActive(null)}
                  >
                    <button type="button" onClick={() => setOpen(s.id)} aria-label={`Open ${s.title} full size`}>
                      <img
                        src={shotSrc(world, s.id, 960)}
                        srcSet={shotSet(world, s)}
                        sizes={hasPlan ? '(max-width: 720px) 100vw, (max-width: 1000px) 60vw, 720px' : '(max-width: 1180px) 100vw, 1120px'}
                        {...shotSize(s)}
                        loading="lazy"
                        decoding="async"
                        alt={s.alt}
                      />
                    </button>
                    <div className="shot-text">
                      <span className="shot-n mono">{numbers.get(s.id)}</span>
                      <p>
                        <strong>{s.title}</strong> {s.caption}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </div>

      {world.credits && (
        <p className="world-plan-note">
          Some models are by other people, adapted under{' '}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">
            CC BY 4.0
          </a>
          :{' '}
          {world.credits.map((c, i) => (
            <span key={c.href}>
              {i > 0 && ', '}
              {c.what} by{' '}
              <a href={c.href} target="_blank" rel="noopener noreferrer">
                {c.by}
              </a>
            </span>
          ))}
          .
        </p>
      )}

      {open && <Lightbox world={world} id={open} onChange={setOpen} onClose={close} />}
    </div>
  );
}

export default function World() {
  const { slug } = useParams();
  const world = worlds.find((w) => w.slug === slug);
  if (!world) return <Navigate to="/worlds" replace />;
  return <WorldView key={world.slug} world={world} />;
}
