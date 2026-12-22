import { allShots, shotSrc, type World } from '../data/worlds';
import './WorldStory.css';

/** A short story set in the world, with a few of its pictures beside it. */
export default function WorldStory({ world }: { world: World }) {
  const story = world.story;
  if (!story) return null;
  const shots = (story.shots ?? []).flatMap((id) => allShots(world).filter((s) => s.id === id));

  return (
    <section className="panel world-story" aria-labelledby="world-story-title">
      <div className="world-story-head">
        <h2 id="world-story-title">{story.title}</h2>
        <p>{story.line}</p>
      </div>
      <div className="world-story-body">
        <div className="world-story-text">
          {story.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        {shots.length > 0 && (
          <ul className="world-story-shots">
            {shots.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>
                  <img src={shotSrc(world, s.id, 960)} width={960} height={540} loading="lazy" alt={s.alt} />
                  <span>{s.title}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
