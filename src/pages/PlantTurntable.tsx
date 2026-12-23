import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLocation } from 'react-router-dom';
import { categories } from '../data/projects';
import { parts, type PartId } from '../play/turntable/parts';
import { createTurntable, type Readout, type Turntable } from '../play/turntable/scene';
import './PlantTurntable.css';

const pieceCount = parts.reduce((n, p) => n + p.count, 0);

/** The path your turning takes, from the crank to the pots. */
const drive: { part: PartId; title: string; text: string }[] = [
  {
    part: 'shaft',
    title: 'The crank turns once',
    text: 'It stands upright, like a pencil sharpener’s. Eight square teeth on the shaft press down on the gear below.',
  },
  {
    part: 'front',
    title: 'The front gear turns 2/5 of the way',
    text: 'Eight teeth push twenty, at a right angle. Square teeth work here, because the two gears aren’t lying flat side by side.',
  },
  {
    part: 'sun',
    title: 'The platform turns 1/10 of the way',
    text: 'Twelve teeth push forty-eight. The big gear carries the platform, so ten crank turns take the plants all the way around.',
  },
];

export default function PlantTurntable() {
  // Pictures elsewhere on the site link straight to these two views.
  const { hash } = useLocation();
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const table = useRef<Turntable | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [apart, setApart] = useState(hash === '#apart');
  const [inside, setInside] = useState(hash === '#inside');
  const [chosen, setChosen] = useState<PartId | null>(null);
  const [read, setRead] = useState<Readout>({ crank: 0, facing: 0, lean: 42, day: 9 });

  useEffect(() => {
    const stop = new AbortController();
    let made: Turntable | null = null;
    createTurntable(
      { canvas: canvas.current!, labels: labels.current!, onSelect: setChosen, onReadout: setRead },
      stop.signal,
    ).then(
      (t) => {
        if (stop.signal.aborted) return t.dispose();
        made = table.current = t;
        setState('ready');
      },
      () => {
        if (!stop.signal.aborted) setState('failed');
      },
    );
    return () => {
      stop.abort();
      made?.dispose();
      table.current = null;
    };
  }, []);

  useEffect(() => table.current?.setApart(apart), [apart, state]);
  useEffect(() => table.current?.setInside(inside), [inside, state]);
  useEffect(() => table.current?.select(chosen), [chosen, state]);

  const part = parts.find((p) => p.id === chosen);
  /** From the lists further down: show the part, and bring the model back into view. */
  const show = (id: PartId) => {
    setChosen(chosen === id ? null : id);
    if (chosen === id) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    stage.current?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  };
  const off = state !== 'ready';

  return (
    <div className="page tt" style={{ '--panel-accent': categories.play.color } as CSSProperties}>
      <div className="page-head">
        <h1>Plant turntable</h1>
        <p>
          Plants on a windowsill grow sideways, toward the light. Turning them now and then keeps them upright. Drag the
          crank to turn this one, tap any part to see what it does, or take the whole thing apart.
        </p>
      </div>

      <section className="panel tt-panel" aria-label="Interactive model">
        <div className="tt-stage" ref={stage}>
          <canvas
            ref={canvas}
            tabIndex={0}
            role="img"
            aria-label="3D model of the plant turntable. Left and right arrow keys turn the crank."
            onKeyDown={(e) => {
              if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
              e.preventDefault();
              table.current?.nudge(e.key === 'ArrowRight' ? 0.25 : -0.25);
            }}
          />
          <div ref={labels} className="tt-labels" aria-hidden="true" />
          {state === 'loading' && <p className="tt-note">Loading the model</p>}
          {state === 'failed' && (
            <p className="tt-note">
              The 3D model couldn’t load. It needs WebGL, so try another browser, or read about the parts below.
            </p>
          )}
          {state === 'ready' && !part && (
            <dl className="tt-read">
              <div>
                <dt>Crank turns</dt>
                <dd>{read.crank.toFixed(1)}</dd>
              </div>
              <div>
                <dt>Platform turned</dt>
                <dd>{read.facing}°</dd>
              </div>
              <div>
                <dt>Day</dt>
                <dd>{read.day}</dd>
              </div>
              <div>
                <dt>Plants lean</dt>
                <dd>{read.lean}°</dd>
              </div>
            </dl>
          )}
          {part && (
            <div className="tt-card" role="status">
              <h2>
                {part.name}
                {part.count > 1 && <span className="mono"> ×{part.count}</span>}
              </h2>
              <p>{part.does}</p>
              <button type="button" onClick={() => setChosen(null)}>
                Show everything
              </button>
            </div>
          )}
        </div>

        <div className="tt-controls">
          <button
            type="button"
            className="tt-main"
            disabled={off}
            onPointerDown={(e) => {
              if (e.button) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              table.current?.crank(true);
            }}
            onPointerUp={() => table.current?.release()}
            onPointerCancel={() => table.current?.release()}
            onContextMenu={(e) => e.preventDefault()}
            onClick={(e) => {
              // The keyboard and screen readers send a click with no pointer.
              if (e.detail === 0) table.current?.nudge(1);
            }}
          >
            Hold to crank
          </button>
          <button type="button" disabled={off} onClick={() => table.current?.skipDays()}>
            Skip 3 days
          </button>
          <button type="button" aria-pressed={inside} disabled={off || apart} onClick={() => setInside((v) => !v)}>
            See inside
          </button>
          <button type="button" aria-pressed={apart} disabled={off} onClick={() => setApart((v) => !v)}>
            {apart ? 'Put it back together' : 'Take it apart'}
          </button>
          <p>
            These plants already lean toward the window. Give the crank five turns, skip three days and watch them
            straighten. Real plants take longer.
          </p>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>How ten turns become one</h2>
        </div>
        <ol className="tt-drive">
          {drive.map((d) => (
            <li key={d.part}>
              <h3>{d.title}</h3>
              <p>{d.text}</p>
              <button type="button" aria-pressed={chosen === d.part} disabled={off} onClick={() => show(d.part)}>
                Show the {parts.find((p) => p.id === d.part)!.name.toLowerCase()}
              </button>
            </li>
          ))}
        </ol>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>All {pieceCount} pieces</h2>
          <p>Nine are 3D printed. The bearings and steel rods are bought, and nothing is glued.</p>
        </div>
        <ul className="tt-parts">
          {parts.map((p) => (
            <li key={p.id}>
              <button type="button" aria-pressed={chosen === p.id} disabled={off} onClick={() => show(p.id)}>
                <span className="tt-swatch" style={{ background: p.color }} />
                {p.name}
                {p.count > 1 && <span className="mono">×{p.count}</span>}
              </button>
              <p>{p.does}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
