import type { World } from '../data/worlds';
import './WorldFilm.css';

/** A recorded walk through a world, for worlds that are best seen moving. Loads nothing until it is played. */
export default function WorldFilm({ world }: { world: World }) {
  const film = world.film;
  if (!film) return null;
  return (
    <section className="panel world-film" aria-labelledby="world-film-title">
      <video controls playsInline preload="none" poster={film.poster} width={1920} height={1080}>
        <source src={film.src} type="video/mp4" />
      </video>
      <div className="world-film-text">
        <h2 id="world-film-title">{film.title}</h2>
        <p>{film.caption}</p>
        <span className="world-film-length mono">{film.length}</span>
      </div>
    </section>
  );
}
