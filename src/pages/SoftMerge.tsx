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
    title: 'Same color, bigger blob',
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
          Bump two blobs of the same color together and they squish into a bigger one. There are ten, from a tiny pink one
          to a big black one. It’s an early concept, and it saves your run so you can come back to it.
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

      <section className="panel sm-why" aria-labelledby="sm-why">
        <h2 id="sm-why">Why I made it</h2>
        <p>
          I was watching HunterWhiz’s merge game clips nearly every night. Then I came across sobosuba, a squishy blob
          game that Japanese streamers love, and I wanted to know why it’s so popular. So I tried making one.
        </p>
        <p>
          My first few game ideas were confusing or just not fun. I went back to simple games that already work, like
          Flappy Bird, 2048 and planet merge, and merging was the part worth keeping. Anyone gets it in seconds, but you
          still have to think.
        </p>
        <p>
          There was a sumo version for a bit. I ended up dropping the theme, the numbers and the heavy 3D, and kept the
          squish and wobble, because I love those little details. Mostly I want it to be something you can play for a
          long time.
        </p>
      </section>
    </div>
  );
}
