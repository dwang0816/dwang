import type { CSSProperties } from 'react';
import { categories } from '../data/projects';
import './SoftMerge.css';

/** The game is one self-contained file, so it can also be opened on its own, full screen. */
const GAME = '/play/soft-merge/game.html';

const how: { title: string; text: string }[] = [
  {
    title: 'Tap where it should go',
    text: 'Or drag to aim and let go. The farther you tap, the harder it hits.',
  },
  {
    title: 'Same colour, bigger blob',
    text: 'Two of a kind flow into the next size up. A big enough merge sends out a wave that pops the little ones.',
  },
  {
    title: 'Mind the rim',
    text: 'Anything pushed off the dish breaks a piece of it. Big merges mend one. When all eight are gone, so is the run.',
  },
];

export default function SoftMerge() {
  return (
    <div className="page sm" style={{ '--panel-accent': categories.play.color } as CSSProperties}>
      <div className="page-head">
        <h1>Soft Merge</h1>
        <p>
          A merge game with no words and no numbers, just soft shapes that squash, stretch and flow together. It’s an
          early concept, and it saves your run so you can come back to it.
        </p>
      </div>

      <section className="panel sm-panel" aria-label="The game">
        <iframe className="sm-game" src={GAME} title="Soft Merge, a physics merge game" />
        <div className="sm-bar">
          <a href={GAME} target="_blank" rel="noopener">
            Open full screen
          </a>
          <p>Best with sound. Works with a finger or a mouse.</p>
        </div>
      </section>

      <section className="panel sm-how" aria-label="How to play">
        <ol>
          {how.map((h) => (
            <li key={h.title}>
              <h2>{h.title}</h2>
              <p>{h.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
