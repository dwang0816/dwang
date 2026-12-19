import { useRef, useState } from 'react';
import type { World } from '../data/worlds';
import './WorldFilm.css';

/**
 * A recorded walk through a world, for worlds that are best seen moving. Loads nothing
 * until it is played. iPhone Safari draws no controls over an unloaded video, so a play
 * button sits on the poster until the film starts. No playsInline: on an iPhone the film
 * opens in the system player, which goes landscape when the phone is turned. Phones and
 * tablets (any width) get the lighter copy, so it starts sooner on a phone connection.
 */
type FullScreenVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };
type Turnable = ScreenOrientation & { lock?: (to: string) => Promise<void> };

/**
 * On a phone, open the film full screen and, where the phone allows it, turn it sideways.
 * iPhone has no requestFullscreen on elements, only its own video player.
 */
function watchFullScreen(v: FullScreenVideo) {
  try {
    if (v.requestFullscreen) {
      v.requestFullscreen()
        .then(() => (screen.orientation as Turnable | undefined)?.lock?.('landscape'))
        .catch(() => {});
    } else {
      v.webkitEnterFullscreen?.();
    }
  } catch {
    // The system player may refuse before the film has loaded; it still plays in the page.
  }
}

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
          controls={started}
          preload="none"
          poster={film.poster}
          width={1920}
          height={1080}
          onPlay={() => setStarted(true)}
        >
          {film.small && <source src={film.small} type="video/mp4" media="(max-width: 900px), (pointer: coarse)" />}
          <source src={film.src} type="video/mp4" />
        </video>
        {!started && (
          <button
            type="button"
            className="world-film-play"
            onClick={() => {
              setStarted(true);
              const v = video.current;
              if (!v) return;
              v.play().catch(() => {});
              if (window.matchMedia('(pointer: coarse)').matches) watchFullScreen(v);
            }}
          >
            <span className="world-film-play-icon" aria-hidden="true" />
            <span>
              Play the walk <span className="mono">{film.length}</span>
            </span>
            <span className="world-film-play-tip">Best full screen, with your phone turned sideways</span>
          </button>
        )}
      </div>
      <div className="world-film-text">
        <h2 id="world-film-title">{film.title}</h2>
        <p>{film.caption}</p>
        <span className="world-film-length mono">{film.length}</span>
        <p className="world-film-tip">
          For the best view, watch it full screen. On a phone, turn it sideways.
        </p>
      </div>
    </section>
  );
}
