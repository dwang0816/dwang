import { CW, G, TAU, strokeGlyph, type Grid } from './ascii';

/**
 * The cursor in the water. It pushes what floats near it out of the way,
 * leaves a faint wake where it has been, and a tap sends out a ripple.
 * Backdrop.tsx feeds it pointer events and steps it once a frame; the scene
 * asks push() how far a point is moved, and draw() adds the wake and ripples.
 */

export const REACH = 150; // px around the cursor that the water feels it
const WAKE = 0.9; // seconds a wake lasts
const RIPPLE = 1.6; // seconds a tap ripple lasts

interface Mark {
  x: number;
  y: number;
  t: number;
}

const PUSH = new Float64Array(2);

export class Current {
  /** Where the water is pushed from: the pointer, eased. */
  x = 0;
  y = 0;
  /** Its velocity, px/s, smoothed. */
  vx = 0;
  vy = 0;
  /** 0..1: how much the cursor is in the water (fades in and out). */
  on = 0;

  private tx = 0;
  private ty = 0;
  private inside = false;
  private seen = false;
  private taps: { x: number; y: number }[] = [];
  private wake: Mark[] = [];
  private ripples: Mark[] = [];

  move(x: number, y: number) {
    this.tx = x;
    this.ty = y;
    if (!this.seen) {
      this.x = x;
      this.y = y;
      this.seen = true;
    }
    this.inside = true;
  }

  leave() {
    this.inside = false;
  }

  tap(x: number, y: number) {
    this.move(x, y);
    if (this.taps.length < 4) this.taps.push({ x, y });
  }

  /** Advance to scene time t; dt seconds since the last step. */
  step(t: number, dt: number) {
    if (dt <= 0) return;
    const k = 1 - Math.exp(-dt / 0.07);
    const nx = this.x + (this.tx - this.x) * k;
    const ny = this.y + (this.ty - this.y) * k;
    const kv = 1 - Math.exp(-dt / 0.15);
    this.vx += ((nx - this.x) / dt - this.vx) * kv;
    this.vy += ((ny - this.y) / dt - this.vy) * kv;
    this.x = nx;
    this.y = ny;
    this.on += ((this.inside ? 1 : 0) - this.on) * (1 - Math.exp(-dt / 0.35));

    for (const p of this.taps) this.ripples.push({ x: p.x, y: p.y, t });
    this.taps.length = 0;
    // A wake mark every letter-width or so the cursor travels.
    const last = this.wake[this.wake.length - 1];
    if (this.inside && (!last || Math.hypot(this.x - last.x, this.y - last.y) >= CW * 1.5)) {
      this.wake.push({ x: this.x, y: this.y, t });
    }
    while (this.wake.length && t - this.wake[0].t > WAKE) this.wake.shift();
    while (this.ripples.length && t - this.ripples[0].t > RIPPLE) this.ripples.shift();
  }

  /**
   * How far the water at (x, y) is pushed, in px: away from the cursor, and a
   * little along with it while it moves. `amp` is the push right next to it.
   * Returns a shared array [dx, dy]; read it before calling again.
   */
  push(x: number, y: number, amp: number, reach = REACH) {
    PUSH[0] = PUSH[1] = 0;
    if (this.on < 0.01) return PUSH;
    const dx = x - this.x;
    const dy = y - this.y;
    const d2 = dx * dx + dy * dy;
    if (d2 >= reach * reach) return PUSH;
    const d = Math.sqrt(d2) || 1;
    const f = (1 - d / reach) ** 2 * this.on;
    const drag = 0.08 * f;
    PUSH[0] = (dx / d) * f * amp + clamp(this.vx * drag, amp);
    PUSH[1] = (dy / d) * f * amp + clamp(this.vy * drag, amp);
    return PUSH;
  }

  /** The wake and the tap ripples, faint, behind everything but the snow. */
  draw(grid: Grid, t: number) {
    for (let i = 0; i < this.wake.length; i++) {
      const p = this.wake[i];
      const age = (t - p.t) / WAKE;
      const v = 0.24 * (1 - age) ** 2;
      const g = age < 0.3 ? G.tilde : age < 0.6 ? G.dash : G.dot;
      // the wake spreads and curls a little as it fades
      const sp = 3 + 10 * age;
      grid.plot(p.x, p.y + sp * Math.sin(i * 1.7 + t * 3), 450, g, 0.52, 0.35, v);
    }
    for (const r of this.ripples) {
      const age = (t - r.t) / RIPPLE;
      const e = 1 - (1 - age) ** 2;
      const v = 0.42 * (1 - age) ** 1.5;
      for (let ring = 0; ring < 2; ring++) {
        const rad = 10 + e * (ring ? 90 : 150);
        const n = Math.max(10, Math.round((TAU * rad) / (CW * 1.4)));
        for (let a = 0; a < n; a++) {
          const ang = (a / n) * TAU;
          // tangent of the circle, with y up for strokeGlyph
          const g = strokeGlyph(ang + Math.PI / 2);
          grid.plot(r.x + rad * Math.cos(ang), r.y - rad * Math.sin(ang), 440, g, 0.53, 0.4, v * (ring ? 0.6 : 1));
        }
      }
    }
  }
}

const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
