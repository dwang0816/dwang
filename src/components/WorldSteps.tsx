import { shotSet, shotSize, shotSrc, type World } from '../data/worlds';
import { FilmFrame } from './WorldFilm';
import './WorldSteps.css';

/** How a world came about: a row of small pictures, then each stage in full, in order. */
export default function WorldSteps({ world }: { world: World }) {
  const steps = world.steps;
  if (!steps) return null;

  return (
    <section className="world-steps" aria-labelledby="world-steps-title">
      <div className="panel world-steps-head">
        <h2 id="world-steps-title">{steps.title}</h2>
        <p>{steps.intro}</p>
        <ol className="world-steps-row">
          {steps.items.map((s, i) => (
            <li key={s.id}>
              <a href={`#${s.id}`}>
                <img src={shotSrc(world, s.image, 960)} width={960} height={540} alt="" />
                <span>
                  <span className="mono">{i + 1}</span> {s.label}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>

      <ol className="world-steps-list">
        {steps.items.map((s, i) => (
          <li key={s.id} id={s.id} className="panel world-step">
            <div className="world-step-text">
              <span className="world-step-n mono" aria-hidden="true">
                {i + 1}
              </span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              {s.film && <span className="world-film-length mono">{s.film.length}</span>}
            </div>
            <div className="world-step-media">
              {s.film ? (
                <FilmFrame film={{ ...s.film, poster: shotSrc(world, s.image, 1920) }} />
              ) : (
                <img
                  src={shotSrc(world, s.image, 960)}
                  srcSet={shotSet(world, { id: s.image, size: s.size })}
                  sizes="(max-width: 900px) 100vw, 820px"
                  {...shotSize(s)}
                  loading="lazy"
                  alt={s.alt}
                />
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
