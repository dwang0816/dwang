import type { Level, PlanShape, Point, Shot } from '../data/worlds';

/** A shot with a known camera position. */
type Placed = Shot & Required<Pick<Shot, 'at' | 'to' | 'fov'>>;
const isPlaced = (s: Shot): s is Placed => !!s.at && !!s.to && s.fov !== undefined;

const CONE = 8; // metres of view drawn in front of each camera

/** The wedge a camera sees, in plan units with y pointing down. */
function cone(shot: Placed, reach: number): string {
  const [x, y] = shot.at;
  const heading = Math.atan2(-(shot.to[1] - y), shot.to[0] - x);
  const half = (shot.fov * Math.PI) / 360;
  const tip = (a: number) => `${x + reach * Math.cos(a)} ${-y + reach * Math.sin(a)}`;
  return `M${x} ${-y}L${tip(heading - half)}A${reach} ${reach} 0 0 1 ${tip(heading + half)}Z`;
}

function Shape({ s, text }: { s: PlanShape; text: number }) {
  switch (s.kind) {
    case 'path':
      return <path className="plan-path" d={s.d} />;
    case 'area':
      return (
        <g>
          <path className={`plan-${s.fill}`} d={s.d} />
          {s.label && s.at && (
            <text className="plan-label" x={s.at[0]} y={-s.at[1]} fontSize={text}>
              {s.label}
            </text>
          )}
        </g>
      );
    case 'water':
    case 'tree':
      return <circle className={`plan-${s.kind}`} cx={s.at[0]} cy={-s.at[1]} r={s.r} />;
    case 'line':
      return <line className="plan-line" x1={s.from[0]} y1={-s.from[1]} x2={s.to[0]} y2={-s.to[1]} />;
    default: {
      const [x0, y0, x1, y1] = s.box;
      return (
        <g>
          <rect className={`plan-${s.kind}`} x={x0} y={-y1} width={x1 - x0} height={y1 - y0} />
          {s.label && (
            <text className="plan-label" x={(x0 + x1) / 2} y={-(y0 + y1) / 2} fontSize={text}>
              {s.label}
            </text>
          )}
        </g>
      );
    }
  }
}

interface Props {
  level: Level;
  /** Number shown on the level's first pin, so numbers run through the whole world. */
  firstNumber: number;
  active: string | null;
  onActive: (id: string | null) => void;
  onPick: (id: string) => void;
}

export default function WorldPlan({ level, firstNumber, active, onActive, onPick }: Props) {
  if (!level.plan || !level.view) return null;
  const [x0, y0, x1, y1] = level.view;
  // Everything is sized against the plan's width, so pins look the same at any zoom.
  const unit = (x1 - x0) / 100;
  const pin = (p: Point) => `translate(${p[0]} ${-p[1]})`;
  const shots = level.shots.flatMap((shot, i) => (isPlaced(shot) ? [{ shot, n: firstNumber + i }] : []));
  // The active pin is drawn last so it sits on top of its neighbours.
  const sorted = [...shots].sort((a, b) => Number(a.shot.id === active) - Number(b.shot.id === active));

  return (
    <svg
      className="plan"
      viewBox={`${x0} ${-y1} ${x1 - x0} ${y1 - y0}`}
      role="group"
      aria-label={`${level.title} plan with camera positions`}
    >
      {level.plan.map((s, i) => (
        <Shape key={i} s={s} text={unit * 3.3} />
      ))}
      {shots.map(({ shot }) => (
        <path
          key={shot.id}
          className={shot.id === active ? 'plan-cone is-active' : 'plan-cone'}
          d={cone(shot, (CONE * unit) / 0.5)}
        />
      ))}
      {sorted.map(({ shot, n }) => (
        <g
          key={shot.id}
          className={shot.id === active ? 'plan-pin is-active' : 'plan-pin'}
          transform={pin(shot.at)}
          role="button"
          tabIndex={0}
          aria-label={`Picture ${n}: ${shot.title}`}
          onClick={() => onPick(shot.id)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onPick(shot.id);
            }
          }}
          onPointerEnter={() => onActive(shot.id)}
          onPointerLeave={() => onActive(null)}
          onFocus={() => onActive(shot.id)}
          onBlur={() => onActive(null)}
        >
          <circle className="plan-hit" r={unit * 6} />
          <circle r={unit * 3.3} />
          <text fontSize={unit * 3.4}>{n}</text>
        </g>
      ))}
    </svg>
  );
}
