import { shotSet, shotSize, shotSrc, type Step, type World } from '../data/worlds';
import { FilmFrame } from './WorldFilm';
import './WorldSteps.css';

/** One stage: its words, and its picture or film beside them. */
function StepBody({ world, step, n }: { world: World; step: Omit<Step, 'label'>; n?: number }) {
  const Title = n ? 'h3' : 'h2';
  return (
    <>
      <div className="world-step-text">
        {n && (
          <span className="world-step-n mono" aria-hidden="true">
            {n}
          </span>
        )}
        <Title>{step.title}</Title>
        <p>{step.text}</p>
        {step.film && <span className="world-film-length mono">{step.film.length}</span>}
      </div>
      <div className="world-step-media">
        {step.film ? (
          <FilmFrame film={{ ...step.film, poster: shotSrc(world, step.image, 1920) }} />
        ) : (
          <img
            src={shotSrc(world, step.image, 960)}
            srcSet={shotSet(world, { id: step.image, size: step.size })}
            sizes="(max-width: 900px) 100vw, 820px"
            {...shotSize(step)}
            loading="lazy"
            alt={step.alt}
          />
        )}
      </div>
    </>
  );
}

/** The picture a world started from, for one that was built straight from it. */
export function WorldOrigin({ world }: { world: World }) {
  const origin = world.origin;
  if (!origin) return null;
  return (
    <section id={origin.id} className="panel world-step world-origin">
      <StepBody world={world} step={origin} />
    </section>
  );
}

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
            <StepBody world={world} step={s} n={i + 1} />
          </li>
        ))}
      </ol>
    </section>
  );
}
