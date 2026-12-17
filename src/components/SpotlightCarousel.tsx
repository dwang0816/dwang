import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Spotlight } from '../data/spotlight';
import './SpotlightCarousel.css';

const AUTOPLAY_MS = 8000;

/** Opens other sites in a new tab and this site's own pages in place. */
function SlideLink({ href, ...rest }: React.ComponentProps<'a'> & { href: string }) {
  return href.startsWith('/') ? (
    <Link to={href} {...rest} />
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" {...rest} />
  );
}

function SlideMedia({ slide }: { slide: Spotlight }) {
  const { media } = slide;
  if (media.kind === 'image') {
    return (
      <SlideLink
        href={media.href}
        className="spot-shot"
        tabIndex={-1}
        aria-hidden="true"
      >
        <img
          src={media.src}
          width={media.width}
          height={media.height}
          loading="lazy"
          decoding="async"
          alt={media.alt}
          style={media.position ? { objectPosition: media.position } : undefined}
        />
      </SlideLink>
    );
  }
  if (media.kind === 'week') {
    return (
      <div className="spot-shot spot-panel spot-week">
        <table>
          <caption className="kicker">{media.caption}</caption>
          <thead>
            <tr>
              <th scope="col">{media.label}</th>
              {media.days.map((d) => (
                <th key={d} scope="col">
                  {d}
                </th>
              ))}
              <th scope="col">Week</th>
            </tr>
          </thead>
          <tbody>
            {media.rows.map((r) => (
              <tr key={r.habit}>
                <th scope="row">{r.habit}</th>
                {r.cells.map((c, i) => (
                  <td key={i} className={c === '·' ? 'is-rest' : 'is-done'}>
                    {c}
                  </td>
                ))}
                <td className="spot-week-total">
                  <span className="mono">{r.total}</span>
                  <span className={r.up ? 'spot-week-change is-up' : 'spot-week-change'}>
                    {r.change}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return (
    <div className="spot-shot spot-panel spot-stats">
      <dl>
        {media.stats.map((s) => (
          <div key={s.label}>
            <dt>{s.label}</dt>
            <dd className="mono">{s.value}</dd>
          </div>
        ))}
      </dl>
      <span className="kicker">{media.caption}</span>
    </div>
  );
}

export default function SpotlightCarousel({ slides }: { slides: Spotlight[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  // Once someone steers the carousel themselves, it stops moving on its own.
  const [touched, setTouched] = useState(false);
  const count = slides.length;

  const goTo = useCallback(
    (i: number) => {
      const track = trackRef.current;
      if (!track) return;
      const next = (i + count) % count;
      track.scrollTo({ left: next * track.clientWidth, behavior: 'smooth' });
    },
    [count],
  );

  const steer = (i: number) => {
    setTouched(true);
    goTo(i);
  };

  // The track scrolls natively (swipe, trackpad), so read the active slide from its position.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => {
      const i = Math.round(track.scrollLeft / track.clientWidth);
      setActive(Math.max(0, Math.min(count - 1, i)));
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => track.removeEventListener('scroll', onScroll);
  }, [count]);

  useEffect(() => {
    if (count < 2 || paused || touched) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      if (!document.hidden) goTo(active + 1);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [active, count, paused, touched, goTo]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      steer(active + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      steer(active - 1);
    }
  };

  const current = slides[active];

  return (
    <section
      className="panel spot"
      style={{ '--spot': current.accent } as React.CSSProperties}
      aria-roledescription="carousel"
      aria-label="Featured"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={onKeyDown}
    >
      <div
        className="spot-track"
        ref={trackRef}
        onPointerDown={() => setTouched(true)}
        onWheel={(e) => Math.abs(e.deltaX) > Math.abs(e.deltaY) && setTouched(true)}
      >
        {slides.map((slide, i) => (
          <article
            key={slide.id}
            className="spot-slide"
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}: ${slide.title}`}
            inert={i !== active}
            style={{ '--spot': slide.accent } as React.CSSProperties}
          >
            <SlideMedia slide={slide} />
            <div className="spot-text">
              <div className="panel-head spot-head">
                <h2>{slide.title}</h2>
                {slide.tags.map((t) => (
                  <span
                    key={t.label}
                    className="tag"
                    style={{ '--tag': t.color } as React.CSSProperties}
                  >
                    {t.label}
                  </span>
                ))}
              </div>
              <div className="spot-body">
                <blockquote className="spot-quote">{slide.quote}</blockquote>
                <p>{slide.body}</p>
                <div className="spot-actions">
                  {slide.actions.map((a) => (
                    <SlideLink
                      key={a.label}
                      href={a.href}
                      className={a.main ? 'spot-btn spot-btn-main' : 'spot-btn'}
                    >
                      {a.label}
                    </SlideLink>
                  ))}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {count > 1 && (
        <div className="spot-controls">
          <div className="spot-dots" role="group" aria-label="Choose a slide">
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                className="spot-dot"
                aria-label={`Show ${slide.title}`}
                aria-current={i === active ? 'true' : undefined}
                style={{ '--spot': slide.accent } as React.CSSProperties}
                onClick={() => steer(i)}
              >
                <span
                  className={!touched && !paused && i === active ? 'spot-dot-fill is-running' : 'spot-dot-fill'}
                  style={{ animationDuration: `${AUTOPLAY_MS}ms` }}
                />
              </button>
            ))}
          </div>
          <span className="spot-count mono" aria-hidden="true">
            {String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>
          <div className="spot-arrows">
            <button
              type="button"
              className="spot-arrow"
              aria-label="Previous"
              onClick={() => steer(active - 1)}
            >
              ←
            </button>
            <button
              type="button"
              className="spot-arrow"
              aria-label="Next"
              onClick={() => steer(active + 1)}
            >
              →
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
