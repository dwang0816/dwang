import { useEffect, useRef, useState } from 'react';
import { clipSrc, type Clip, type World } from '../data/worlds';
import './WorldClips.css';

const stillPreferred = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** One loop. It loads and plays only while it is on screen, and waits to be pressed if motion is turned down. */
function ClipTile({ world, clip }: { world: World; clip: Clip }) {
  const video = useRef<HTMLVideoElement>(null);
  const [still] = useState(stillPreferred);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!v || still) return;
    const watch = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.35 },
    );
    watch.observe(v);
    return () => watch.disconnect();
  }, [still]);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <li className="world-clip">
      <div className="world-clip-frame">
        <video
          ref={video}
          muted
          loop
          playsInline
          preload="none"
          poster={clipSrc(world, clip.id, 'webp')}
          width={1280}
          height={720}
          aria-label={clip.alt}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        >
          <source src={clipSrc(world, clip.id, 'mp4')} type="video/mp4" />
        </video>
        <button
          type="button"
          className="world-clip-toggle mono"
          onClick={toggle}
          aria-label={`${playing ? 'Pause' : 'Play'} ${clip.title}`}
        >
          {playing ? 'Pause' : 'Play'}
        </button>
      </div>
      <p>
        <strong>{clip.title}</strong> {clip.caption}
      </p>
    </li>
  );
}

/** A grid of short loops: the things in a world that only make sense moving. */
export default function WorldClips({ world }: { world: World }) {
  const clips = world.clips;
  if (!clips) return null;
  return (
    <section className="panel world-clips" aria-labelledby="world-clips-title">
      <div className="world-clips-head">
        <h2 id="world-clips-title">{clips.title}</h2>
        <p>{clips.intro}</p>
      </div>
      <ul>
        {clips.items.map((c) => (
          <ClipTile key={c.id} world={world} clip={c} />
        ))}
      </ul>
    </section>
  );
}
