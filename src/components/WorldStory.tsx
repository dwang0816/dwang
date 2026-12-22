import { allShots, shotSrc, type World } from '../data/worlds';
import './WorldStory.css';

/** A short story set in the world, each part with the picture it is about beside it. */
export default function WorldStory({ world }: { world: World }) {
  const story = world.story;
  if (!story) return null;
  const shots = allShots(world);

  return (
    <section className="panel world-story" aria-labelledby="world-story-title">
      <div className="world-story-head">
        <h2 id="world-story-title">{story.title}</h2>
        <p>{story.line}</p>
      </div>
      <div className="world-story-body">
        {story.parts.map((part) => {
          const shot = shots.find((s) => s.id === part.shot);
          return (
            <div key={part.text[0]} className={`world-story-part${part.picture === 'end' ? ' is-end' : ''}`}>
              <div className="world-story-text">
                {part.text.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              {shot && (
                <a className="world-story-shot" href={`#${shot.id}`} title={shot.title}>
                  <img src={shotSrc(world, shot.id, 960)} width={960} height={540} loading="lazy" alt={shot.alt} />
                </a>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
