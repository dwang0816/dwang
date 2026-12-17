import { useEffect, useRef } from 'react';
import { allShots, shotSet, shotSize, shotSrc, type World } from '../data/worlds';

interface Props {
  world: World;
  /** The open shot's id. */
  id: string;
  onChange: (id: string) => void;
  onClose: () => void;
}

/** Full-window viewer: arrow keys, buttons or a swipe move between shots. */
export default function Lightbox({ world, id, onChange, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const swipe = useRef<number | null>(null);
  const shots = allShots(world);
  const index = shots.findIndex((s) => s.id === id);
  const shot = shots[index];
  const step = (by: number) => onChange(shots[(index + by + shots.length) % shots.length].id);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
      dialog.close();
    };
  }, []);

  // Fetch the neighbours so stepping through is instant.
  useEffect(() => {
    for (const by of [1, -1]) {
      const next = shots[(index + by + shots.length) % shots.length];
      const img = new Image();
      img.sizes = '100vw';
      img.srcset = shotSet(world, next);
    }
  }, [index, shots, world]);

  return (
    <dialog
      ref={ref}
      className="lightbox"
      aria-label={`${world.name}: ${shot.title}`}
      style={{ '--world': world.accent } as React.CSSProperties}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <img
        key={shot.id}
        src={shotSrc(world, shot.id, 1920)}
        srcSet={shotSet(world, shot)}
        sizes="100vw"
        {...shotSize(shot)}
        alt={shot.alt}
        onTouchStart={(e) => (swipe.current = e.touches.length === 1 ? e.touches[0].clientX : null)}
        onTouchEnd={(e) => {
          if (swipe.current === null) return;
          const moved = e.changedTouches[0].clientX - swipe.current;
          swipe.current = null;
          if (Math.abs(moved) > 50) step(moved < 0 ? 1 : -1);
        }}
      />
      <div className="lightbox-bar">
        <div className="lightbox-text" aria-live="polite">
          <strong>{shot.title}</strong>
          <span>{shot.caption}</span>
        </div>
        <span className="lightbox-count mono">
          {index + 1} / {shots.length}
        </span>
        <button type="button" onClick={() => step(-1)} aria-label="Previous picture">
          ←
        </button>
        <button type="button" onClick={() => step(1)} aria-label="Next picture">
          →
        </button>
        <button type="button" onClick={onClose}>
          Close
        </button>
      </div>
    </dialog>
  );
}
