import { useRef, useState } from 'react';
import type { World } from '../data/worlds';
import './WorldFilm.css';

/**
 * A recorded walk through a world, for worlds that are best seen moving. Loads nothing
 * until it is played. iPhone Safari draws no controls over an unloaded video, so a play
 * button sits on the poster until the film starts.
 */
export default function WorldFilm({ world }: { world: World }) {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const film = world.film;
  if (!film) return null;
  return (
    <section className="panel world-film" aria-labelledby="world-film-title">
      <div className="world-film-frame">
        <video
          ref={video}
          controls
          playsInline
          preload="none"
          poster={film.poster}
          width={1920}
          height={1080}
          onPlay={() => setStarted(true)}
        >
          <source src={film.src} type="video/mp4" />
        </video>
        {!started && (
          <button
            type="button"
            className="world-film-play"
            onClick={() => {
              setStarted(true);
              void video.current?.play();
            }}
          >
            <span className="world-film-play-icon" aria-hidden="true" />
            <span>
              Play the walk <span className="mono">{film.length}</span>
            </span>
          </button>
        )}
      </div>
      <div className="world-film-text">
        <h2 id="world-film-title">{film.title}</h2>
        <p>{film.caption}</p>
        <span className="world-film-length mono">{film.length}</span>
      </div>
    </section>
  );
}
