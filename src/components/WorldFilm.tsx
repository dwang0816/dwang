import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { createPortal, flushSync } from 'react-dom';
import type { Film as FullFilm, World } from '../data/worlds';
import { streamFilm } from './streamFilm';
import './WorldFilm.css';

type Film = Omit<FullFilm, 'caption'>;
type Turnable = ScreenOrientation & { lock?: (to: string) => Promise<void>; unlock?: () => void };

/** Seconds of film buffered ahead of the playhead before the loading bar counts as full. */
const AHEAD = 6;
/** How long the phone player's controls stay up after the last touch. */
const HIDE_AFTER = 2500;

/**
 * Phones play the 720p copy, which sits next to the film's main playlist: a full watch is
 * about 120 MB there instead of 290. Tablets and computers keep 1080p.
 */
const isPhone = () => Math.min(window.screen.width, window.screen.height) < 600;
const phoneCopy = (src: string) => src.replace(/[^/]+$/, '720p/index.m3u8');
const copyFor = (src: string) => (isPhone() ? phoneCopy(src) : src);

const clock = (s: number) => {
  if (!Number.isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};

/** End of the buffered stretch the playhead is in, in seconds. */
const bufferedEnd = (v: HTMLVideoElement) => {
  for (let i = 0; i < v.buffered.length; i++) {
    if (v.buffered.start(i) <= v.currentTime + 0.5 && v.currentTime <= v.buffered.end(i)) {
      return v.buffered.end(i);
    }
  }
  return v.currentTime;
};

/**
 * Whether the film is waiting for data, and how much of the next few seconds has arrived.
 * `asked` is true from the moment someone presses play.
 */
function useLoading(ref: RefObject<HTMLVideoElement | null>, asked: boolean) {
  const [waiting, setWaiting] = useState(false);
  const [share, setShare] = useState(0);
  useEffect(() => {
    const v = ref.current;
    if (!v || !asked) return;
    const measure = () => setShare(Math.min(1, (bufferedEnd(v) - v.currentTime) / AHEAD));
    const wait = () => {
      setWaiting(true);
      measure();
    };
    const go = () => setWaiting(false);
    // Ready but not playing (the phone refused to start it): hand back to the play button.
    const ready = () => v.paused && setWaiting(false);
    setWaiting(v.readyState < 3);
    measure();
    const on: [string, () => void][] = [
      ['waiting', wait],
      ['seeking', wait],
      ['loadstart', wait],
      ['progress', measure],
      ['timeupdate', measure],
      ['playing', go],
      ['canplay', ready],
      ['pause', go],
      ['ended', go],
      ['error', go],
    ];
    on.forEach(([e, f]) => v.addEventListener(e, f));
    return () => on.forEach(([e, f]) => v.removeEventListener(e, f));
  }, [ref, asked]);
  return { waiting: asked && waiting, share };
}

function LoadingBar({ share }: { share: number }) {
  return (
    <div className="film-loading" role="status">
      <span>Loading the film…</span>
      <div className="film-loading-track">
        <div className="film-loading-fill" style={{ width: `${Math.max(6, share * 100)}%` }} />
      </div>
    </div>
  );
}

/**
 * The phone player: the film fills the screen, one tap shows or hides the controls, and
 * they hide by themselves while it plays. Android and iPad get real full screen and a
 * sideways lock; iPhone allows neither for a page, so there it covers the page and asks
 * you to turn the phone.
 */
function Theater({
  film,
  box,
  video,
  onClose,
}: {
  film: Film;
  box: RefObject<HTMLDivElement | null>;
  video: RefObject<HTMLVideoElement | null>;
  onClose: (at: number) => void;
}) {
  const [playing, setPlaying] = useState(false);
  const [shown, setShown] = useState(true);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(0);
  const [loaded, setLoaded] = useState(0);
  const [muted, setMuted] = useState(false);
  const { waiting, share } = useLoading(video, true);
  const timer = useRef(0);

  const keepUp = useCallback(() => {
    setShown(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setShown(false), HIDE_AFTER);
  }, []);

  // Controls stay up while paused; once playing they hide after a pause in touches.
  useEffect(() => {
    if (!playing) {
      window.clearTimeout(timer.current);
      setShown(true);
    } else {
      timer.current = window.setTimeout(() => setShown(false), HIDE_AFTER);
    }
    return () => window.clearTimeout(timer.current);
  }, [playing]);

  const close = useCallback(() => {
    const v = video.current;
    const at = v ? v.currentTime : 0;
    v?.pause();
    (screen.orientation as Turnable | undefined)?.unlock?.();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    onClose(at);
  }, [video, onClose]);

  useEffect(() => {
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = 'hidden';
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close();
    // Leaving full screen with the phone's back gesture closes the player too.
    const left = () => !document.fullscreenElement && close();
    window.addEventListener('keydown', key);
    document.addEventListener('fullscreenchange', left);
    return () => {
      root.style.overflow = before;
      window.removeEventListener('keydown', key);
      document.removeEventListener('fullscreenchange', left);
    };
  }, [close]);

  const v = video.current;
  const toggle = () => {
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <div
      ref={box}
      className={`film-theater${shown ? ' is-shown' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={film.title}
      onClick={() => {
        if (shown && playing) {
          window.clearTimeout(timer.current);
          setShown(false);
        } else keepUp();
      }}
    >
      <video
        ref={video}
        poster={film.poster}
        playsInline
        preload="auto"
        muted={muted}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onLoadedMetadata={(e) => setLength(e.currentTarget.duration)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onProgress={(e) => setLoaded(bufferedEnd(e.currentTarget))}
      />

      {waiting && <LoadingBar share={share} />}

      {/* Taps on controls act on the control and keep the controls up. */}
      <div className="film-controls" onClick={(e) => e.stopPropagation()} aria-hidden={!shown}>
        <div className="film-top">
          <button type="button" className="film-btn" onClick={close} aria-label="Close the film">
            ✕
          </button>
          <span className="film-turn">Turn your phone sideways</span>
          <button
            type="button"
            className="film-btn"
            onClick={() => {
              setMuted(!muted);
              keepUp();
            }}
            aria-label={muted ? 'Sound on' : 'Sound off'}
          >
            {muted ? '🔇' : '🔊'}
          </button>
        </div>
        {!waiting && (
          <button
            type="button"
            className="film-btn film-big"
            onClick={() => {
              toggle();
              keepUp();
            }}
            aria-label={playing ? 'Pause' : 'Play'}
          >
            <span className={playing ? 'film-icon-pause' : 'film-icon-play'} aria-hidden="true" />
          </button>
        )}
        <div className="film-bottom mono">
          <span>{clock(time)}</span>
          <input
            type="range"
            min={0}
            max={length || 1}
            step={0.1}
            value={time}
            aria-label="Position in the film"
            style={{
              '--played': `${(time / (length || 1)) * 100}%`,
              '--loaded': `${(loaded / (length || 1)) * 100}%`,
            } as React.CSSProperties}
            onChange={(e) => {
              const to = Number(e.currentTarget.value);
              if (v) v.currentTime = to;
              setTime(to);
              keepUp();
            }}
          />
          <span>-{clock(length - time)}</span>
        </div>
      </div>
    </div>
  );
}

/**
 * One film and its play button. Loads nothing until it is played. On a computer it plays in the page with the browser's controls.
 * On a phone or tablet it opens in the player above, because iPhone's own player keeps
 * its controls over the picture.
 */
export function FilmFrame({ film }: { film: Film }) {
  const [touch] = useState(() => window.matchMedia('(pointer: coarse)').matches);
  const [started, setStarted] = useState(false);
  const [theater, setTheater] = useState(false);
  const resumeAt = useRef(0);
  const inline = useRef<HTMLVideoElement>(null);
  const stageVideo = useRef<HTMLVideoElement>(null);
  const stageBox = useRef<HTMLDivElement>(null);
  const { waiting, share } = useLoading(inline, started);
  const letGo = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => letGo.current?.(), []);
  const closeTheater = useCallback((at: number) => {
    resumeAt.current = at;
    letGo.current?.();
    setTheater(false);
  }, []);

  const play = () => {
    if (!touch) {
      setStarted(true);
      if (inline.current) letGo.current = streamFilm(inline.current, copyFor(film.src));
      return;
    }
    // Render the player now, inside this tap, so the phone lets it play with sound.
    flushSync(() => setTheater(true));
    const v = stageVideo.current;
    const box = stageBox.current;
    if (!v) return;
    letGo.current = streamFilm(v, copyFor(film.src), resumeAt.current);
    box
      ?.requestFullscreen?.()
      .then(() => (screen.orientation as Turnable | undefined)?.lock?.('landscape'))
      .catch(() => {});
  };

  const label = resumeAt.current ? 'Keep watching' : `Play ${film.title.charAt(0).toLowerCase()}${film.title.slice(1)}`;

  return (
    <>
      <div className="world-film-frame">
        <video
          ref={inline}
          controls={started}
          playsInline
          preload="none"
          poster={film.poster}
          width={1920}
          height={1080}
          onPlay={(e) => {
            // One film at a time, on pages with several.
            for (const v of document.querySelectorAll<HTMLVideoElement>('.world-film-frame video')) {
              if (v !== e.currentTarget) v.pause();
            }
          }}
        />
        {waiting && <LoadingBar share={share} />}
        {!started && (
          <button type="button" className="world-film-play" onClick={play}>
            <span className="world-film-play-icon" aria-hidden="true" />
            <span>
              {label} <span className="mono">{film.length}</span>
            </span>
            <span className="world-film-play-tip">Best full screen, with your phone turned sideways</span>
          </button>
        )}
      </div>
      {theater &&
        createPortal(
          <Theater film={film} box={stageBox} video={stageVideo} onClose={closeTheater} />,
          document.body,
        )}
    </>
  );
}

/** A recorded walk through a world, for worlds that are best seen moving. */
export default function WorldFilm({ world }: { world: World }) {
  const film = world.film;
  if (!film) return null;
  return (
    <section className="panel world-film" aria-labelledby="world-film-title">
      <FilmFrame film={film} />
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
