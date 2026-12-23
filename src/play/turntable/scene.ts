import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  Raycaster,
  Scene,
  SRGBColorSpace,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { parts, type PartId } from './parts';

const TAU = Math.PI * 2;

/** Turns per crank turn: 8 square teeth drive 20, then 12 teeth drive 48. */
export const FRONT_RATIO = 8 / 20;
export const PLATFORM_RATIO = FRONT_RATIO * (12 / 48);

export interface Readout {
  /** Crank turns so far. */
  crank: number;
  /** Which way the platform faces, 0 to 359 degrees. */
  facing: number;
  /** How far the plants lean, in degrees. */
  lean: number;
  day: number;
}

export interface Turntable {
  setApart(on: boolean): void;
  setInside(on: boolean): void;
  select(id: PartId | null): void;
  /** Adds one crank turn; `held` keeps it going until release(). */
  crank(held: boolean): void;
  release(): void;
  nudge(turns: number): void;
  skipDays(): void;
  dispose(): void;
}

interface Options {
  canvas: HTMLCanvasElement;
  labels: HTMLElement;
  onSelect(id: PartId | null): void;
  onReadout(r: Readout): void;
}

/** One placed copy of a part. Offsets are where it goes when taken apart, in mm. */
interface Piece {
  id: PartId;
  /** Pose in the assembled turntable. */
  home: Matrix4;
  /** Turns of this part, about its own Z, per crank turn. */
  ratio: number;
  out: [number, number, number];
  /** When it leaves, as a fraction of the whole take-apart. */
  leaves: number;
  holder: Group;
  spin: Group;
}

const pose = (o: number[], x: number[], y: number[], z: number[]) =>
  new Matrix4().set(x[0], y[0], z[0], o[0], x[1], y[1], z[1], o[1], x[2], y[2], z[2], o[2], 0, 0, 0, 1);
const flat = (x: number, y: number, z: number) => pose([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1]);

/** Poses are the CAD assembly's own. */
function placements(): Omit<Piece, 'holder' | 'spin'>[] {
  const list: Omit<Piece, 'holder' | 'spin'>[] = [
    { id: 'base', home: flat(0, 0, 0), ratio: 0, out: [0, 0, 0], leaves: 0 },
    {
      id: 'handle',
      home: pose([0, -82.3, 30.6], [-0.5, 0, 0.866025], [-0.866025, 0, -0.5], [0, -1, 0]),
      ratio: 1,
      out: [0, -78, 26],
      leaves: 0,
    },
    { id: 'platform', home: flat(0, 0, 25.4), ratio: -PLATFORM_RATIO, out: [0, 0, 152], leaves: 0.1 },
    { id: 'cover', home: flat(0, 0, 26.2), ratio: 0, out: [0, -46, 92], leaves: 0.22 },
    {
      id: 'shaft',
      home: pose([0, -65.7, 30.6], [1, 0, 0], [0, 0, 1], [0, -1, 0]),
      ratio: 1,
      out: [0, -44, 26],
      leaves: 0.34,
    },
    { id: 'front', home: flat(0, -48, 2.4), ratio: FRONT_RATIO, out: [0, 0, 92], leaves: 0.42 },
    { id: 'planet', home: flat(-28.21369, 38.83282, 2.4), ratio: FRONT_RATIO, out: [0, 0, 92], leaves: 0.48 },
    { id: 'planet', home: flat(28.21369, 38.83282, 2.4), ratio: FRONT_RATIO, out: [0, 0, 92], leaves: 0.48 },
    { id: 'sun', home: flat(0, 0, 2.4), ratio: -PLATFORM_RATIO, out: [0, 0, 50], leaves: 0.56 },
  ];
  for (let i = 0; i < 5; i++) {
    const a = (36 + i * 72) * (Math.PI / 180);
    const s = Math.sin(a);
    const c = -Math.cos(a);
    const at = pose([52 * s, 52 * c, 22.4], [0, 0, 1], [c, -s, 0], [s, c, 0]);
    // The rolling speed is the platform's, over the bearing's 3 mm radius.
    list.push({ id: 'bearing', home: at, ratio: (-52 / 3) * PLATFORM_RATIO, out: [34 * s, 34 * c, 30], leaves: 0.62 });
    list.push({ id: 'rod', home: at, ratio: 0, out: [34 * s, 34 * c, 14], leaves: 0.62 });
  }
  return list;
}

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const ease = (t: number) => t * t * (3 - 2 * t);

async function loadShapes(url: string): Promise<Map<PartId, BufferGeometry>> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`parts.bin: ${res.status}`);
  const buf = await res.arrayBuffer();
  const headLength = new DataView(buf).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, headLength))) as Record<
    PartId,
    { p: number; v: number; i: number; n: number }
  >;
  const start = 4 + headLength;
  const shapes = new Map<PartId, BufferGeometry>();
  for (const { id } of parts) {
    const h = head[id];
    // Stored as hundredths of a millimetre.
    const pos = Float32Array.from(new Int16Array(buf, start + h.p, h.v * 3), (n) => n / 100);
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setIndex(new BufferAttribute(new Uint16Array(buf, start + h.i, h.n), 1));
    shapes.set(id, toCreasedNormals(g, 0.6));
    g.dispose();
  }
  return shapes;
}

/** Sky seen through the window: bright low down, with a soft sun on one side. */
function skyTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const g = c.getContext('2d')!;
  const v = g.createLinearGradient(0, 0, 0, 192);
  v.addColorStop(0, '#7fb0cf');
  v.addColorStop(0.65, '#cfe3e6');
  v.addColorStop(1, '#f6e7c6');
  g.fillStyle = v;
  g.fillRect(0, 0, 256, 192);
  const s = g.createRadialGradient(178, 62, 4, 178, 62, 90);
  s.addColorStop(0, 'rgba(255,250,228,1)');
  s.addColorStop(0.18, 'rgba(255,246,214,.75)');
  s.addColorStop(1, 'rgba(255,240,200,0)');
  g.fillStyle = s;
  g.fillRect(0, 0, 256, 192);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

const JOINTS = 6;
const MAX_LEAN = 52; // degrees

/** A seedling whose stem is a chain of joints, so it can bend along its length. */
class Seedling {
  root = new Group();
  private joints: Group[] = [];

  constructor(x: number, y: number, tall: number, turn: number, stem: MeshStandardMaterial, leaf: MeshStandardMaterial) {
    this.root.position.set(x, y, 0);
    const step = tall / JOINTS;
    let parent: Object3D = this.root;
    for (let i = 0; i < JOINTS; i++) {
      const j = new Group();
      j.position.z = i ? step : 0;
      const piece = new Mesh(new CylinderGeometry(1.15 - i * 0.1, 1.25 - i * 0.1, step * 1.08, 8), stem);
      piece.rotation.x = Math.PI / 2;
      piece.position.z = step / 2;
      piece.castShadow = true;
      j.add(piece);
      if (i >= 2) this.leaves(j, step * 0.8, 5 + (JOINTS - i) * 1.9, turn + i * 1.75, leaf);
      parent.add(j);
      parent = j;
      this.joints.push(j);
    }
    this.leaves(parent, step, 6, turn, leaf);
  }

  private leaves(on: Object3D, z: number, size: number, turn: number, mat: MeshStandardMaterial) {
    for (const side of [0, Math.PI]) {
      const arm = new Group();
      arm.position.z = z;
      arm.rotation.z = turn + side;
      const blade = new Mesh(new SphereGeometry(1, 14, 10), mat);
      blade.scale.set(size, size * 0.52, 0.7);
      blade.position.set(size * 0.95, 0, size * 0.22);
      blade.rotation.y = -0.32;
      blade.castShadow = true;
      arm.add(blade);
      on.add(arm);
    }
  }

  /** Lean is a vector in the platform's own frame; its length is 0 to 1. */
  bend(lean: Vector2) {
    const axis = new Vector3(-lean.y, lean.x, 0);
    const amount = axis.length();
    if (amount > 1e-5) axis.divideScalar(amount);
    else axis.set(1, 0, 0);
    const each = (amount * MAX_LEAN * (Math.PI / 180)) / JOINTS;
    for (const j of this.joints) j.quaternion.setFromAxisAngle(axis, each);
  }
}

export async function createTurntable({ canvas, labels, onSelect, onReadout }: Options, signal: AbortSignal): Promise<Turntable> {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  const giveUp = () => {
    renderer.dispose();
    throw new DOMException('Stopped', 'AbortError');
  };
  let shapes: Map<PartId, BufferGeometry>;
  try {
    shapes = await loadShapes('/play/plant-turntable/parts.bin');
  } catch (e) {
    renderer.dispose();
    throw e;
  }
  if (signal.aborted) giveUp();

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 20, 4000);
  camera.up.set(0, 0, 1);

  // ── Light: the window is the strong one, as it is for the plants ──
  scene.add(new HemisphereLight('#e6edf2', '#9a8e84', 1.9));
  const sun = new DirectionalLight('#fff1d6', 3);
  sun.position.set(110, 330, 330);
  sun.target.position.set(0, 0, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.6;
  Object.assign(sun.shadow.camera, { left: -230, right: 230, top: 230, bottom: -230, near: 60, far: 900 });
  scene.add(sun, sun.target);
  const room = new DirectionalLight('#fff1e6', 1.7);
  room.position.set(120, -340, 260);
  scene.add(room);

  // ── The windowsill ──
  const wood = new MeshStandardMaterial({ color: '#8d7c6c', roughness: 0.9 });
  const frameMat = new MeshStandardMaterial({ color: '#d9d4ca', roughness: 0.7, transparent: true });
  const sky = new MeshBasicMaterial({ map: skyTexture(), transparent: true, toneMapped: false });
  const box = (w: number, d: number, h: number, x: number, y: number, z: number, m: MeshStandardMaterial) => {
    const b = new Mesh(new BoxGeometry(w, d, h), m);
    b.position.set(x, y, z);
    b.receiveShadow = true;
    return b;
  };
  // The sill stops short of the crank, so the knob has room to swing.
  scene.add(box(440, 232, 16, 0, 28, -8, wood));
  const windowGroup = new Group();
  const pane = new Mesh(new PlaneGeometry(376, 236), sky);
  pane.rotation.x = Math.PI / 2;
  pane.position.set(0, 136, 126);
  windowGroup.add(
    pane,
    box(400, 14, 14, 0, 134, 7, frameMat),
    box(400, 14, 14, 0, 134, 245, frameMat),
    box(14, 14, 252, -193, 134, 126, frameMat),
    box(14, 14, 252, 193, 134, 126, frameMat),
    box(8, 10, 236, 0, 132, 126, frameMat),
    box(376, 10, 8, 0, 132, 150, frameMat),
  );
  scene.add(windowGroup);

  // ── The parts ──
  const mats = new Map<PartId, MeshStandardMaterial>();
  const names = new Map<PartId, HTMLElement>();
  const leaders = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const lines = new Map<PartId, SVGLineElement>();
  labels.append(leaders);
  for (const p of parts) {
    const metal = p.id === 'bearing' || p.id === 'rod';
    mats.set(
      p.id,
      new MeshStandardMaterial({ color: p.color, roughness: metal ? 0.35 : 0.62, metalness: metal ? 0.55 : 0, transparent: true }),
    );
    const tag = document.createElement('span');
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    leaders.append(line);
    lines.set(p.id, line);
    tag.textContent = p.count > 1 ? `${p.name} ×${p.count}` : p.name;
    labels.append(tag);
    names.set(p.id, tag);
  }
  const pieces: Piece[] = placements().map((p) => {
    const holder = new Group();
    const spin = new Group();
    const mesh = new Mesh(shapes.get(p.id), mats.get(p.id));
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData.id = p.id;
    spin.add(mesh);
    holder.add(spin);
    holder.matrixAutoUpdate = false;
    scene.add(holder);
    return { ...p, holder, spin };
  });
  const piece = (id: PartId) => pieces.find((p) => p.id === id)!;

  // A generous, unseen target around the crank, so a thumb can grab it.
  const grip = new Mesh(new CylinderGeometry(34, 34, 44, 20), new MeshBasicMaterial());
  grip.rotation.x = Math.PI / 2;
  grip.position.z = 12;
  grip.visible = false;
  piece('handle').holder.add(grip);

  // ── Pots and plants, riding on the platform ──
  const garden = new Group();
  garden.position.z = 6.4;
  piece('platform').spin.add(garden);
  const clay = [
    new MeshStandardMaterial({ color: '#e7dfd2', roughness: 0.8 }),
    new MeshStandardMaterial({ color: '#7f9a94', roughness: 0.8 }),
    new MeshStandardMaterial({ color: '#4d5561', roughness: 0.8 }),
  ];
  const soil = new MeshStandardMaterial({ color: '#4a382c', roughness: 1 });
  const stem = new MeshStandardMaterial({ color: '#7fae5a', roughness: 0.7 });
  const leaf = new MeshStandardMaterial({ color: '#5a9b4c', roughness: 0.6 });
  const plants = [
    [0, -29, 66, 0.4],
    [26, 16, 54, 1.5],
    [-26, 16, 74, 2.6],
  ].map(([x, y, tall, turn], i) => {
    const pot = new Mesh(new CylinderGeometry(20, 15.5, 30, 40), clay[i]);
    pot.rotation.x = Math.PI / 2;
    pot.position.set(x, y, 15);
    const dirt = new Mesh(new CylinderGeometry(18, 18, 1, 32), soil);
    dirt.rotation.x = Math.PI / 2;
    dirt.position.set(x, y, 29.8);
    pot.castShadow = pot.receiveShadow = dirt.receiveShadow = true;
    const plant = new Seedling(x, y, tall, turn, stem, leaf);
    plant.root.position.z = 30;
    garden.add(pot, dirt, plant.root);
    return plant;
  });

  // ── State ──
  let apart = 0;
  let apartGoal = 0;
  let inside = false;
  let chosen: PartId | null = null;
  let turns = 0;
  let turnsGoal = 0;
  let held = false;
  let day = 9;
  /** In the platform's frame. The plants start out bent at the window. */
  const lean = new Vector2(0, 0.8);
  const leanGoal = lean.clone();
  const look = new Map<PartId, number>(parts.map((p) => [p.id, 1]));
  let glassSeen = 1;
  let gardenSize = 1;

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = !still;
  controls.enablePan = false;
  controls.enableZoom = false; // the page scrolls instead
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = 1.62;
  controls.rotateSpeed = 0.75;
  // Sideways swipes turn the model; up and down still scrolls the page.
  canvas.style.touchAction = 'pan-y';

  // Three-quarter view: the crank is in reach, and a lean toward the window shows as a lean.
  const view = new Vector3(0.95, -0.92, 0.5).normalize();
  // Where to look, and half the height and width that must fit, in mm.
  const near = { at: new Vector3(0, -6, 62), tall: 100, wide: 108 };
  const gears = { at: new Vector3(0, -12, 24), tall: 66, wide: 92 };
  const far = { at: new Vector3(0, -30, 92), tall: 138, wide: 176 };
  let closer = 0;
  camera.position.copy(near.at).addScaledVector(view, 900);
  controls.target.copy(near.at);

  /** Keeps the subject filling the frame, whatever the frame's shape. */
  const frameView = () => {
    const t = ease(apart);
    const mix = (n: number, g: number, f: number) => n + (g - n) * closer * (1 - t) + (f - n) * t;
    const goal = near.at.clone().lerp(gears.at, closer * (1 - t)).lerp(far.at, t);
    const half = Math.tan((camera.fov * Math.PI) / 360);
    const dist = Math.max(
      mix(near.tall, gears.tall, far.tall) / half,
      mix(near.wide, gears.wide, far.wide) / (half * camera.aspect),
    );
    const dir = camera.position.clone().sub(controls.target).normalize();
    controls.target.copy(goal);
    camera.position.copy(goal).addScaledVector(dir, dist);
  };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas.parentElement!;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    wake();
  };

  let last: Readout | null = null;
  const report = () => {
    const facing = Math.round(((((turns * PLATFORM_RATIO) % 1) + 1) % 1) * 360) % 360;
    const r: Readout = {
      crank: Math.round(turns * 10) / 10 + 0,
      facing,
      lean: Math.round(lean.length() * MAX_LEAN),
      day,
    };
    if (last && last.crank === r.crank && last.facing === r.facing && last.lean === r.lean && last.day === r.day) return;
    last = r;
    onReadout(r);
  };

  /** Moves v toward goal; returns true while it still has somewhere to go. */
  const approach = (v: number, goal: number, rate: number, dt: number): [number, boolean] => {
    if (still || Math.abs(goal - v) < 0.002) return [goal, false];
    return [v + (goal - v) * (1 - Math.exp(-rate * dt)), true];
  };

  const offset = new Matrix4();
  const spot = new Vector3();

  const step = (dt: number): boolean => {
    let busy = false;

    if (apart !== apartGoal) {
      const d = still ? 1 : dt / 2.4;
      apart = apartGoal > apart ? Math.min(apartGoal, apart + d) : Math.max(apartGoal, apart - d);
      busy = true;
    }
    if (held) turnsGoal = Math.max(turnsGoal, turns + 0.35);
    if (turns !== turnsGoal) {
      const gap = turnsGoal - turns;
      const most = 1.25 * dt; // turns a second, about as fast as a hand goes
      turns = Math.abs(gap) <= most ? turnsGoal : turns + Math.sign(gap) * most;
      busy = true;
    }
    if (lean.distanceTo(leanGoal) > 0.002) {
      lean.lerp(leanGoal, still ? 1 : 1 - Math.exp(-2.6 * dt));
      busy = true;
    } else lean.copy(leanGoal);

    for (const p of pieces) {
      const t = ease(clamp((apart - p.leaves) / (1 - 0.62)));
      offset.makeTranslation(p.out[0] * t, p.out[1] * t, p.out[2] * t);
      p.holder.matrix.multiplyMatrices(offset, p.home);
      p.holder.matrixWorldNeedsUpdate = true;
      p.spin.rotation.z = turns * p.ratio * TAU;
    }
    for (const p of plants) p.bend(lean);

    // Fade what is in the way of what is being shown.
    for (const p of parts) {
      let goal = 1;
      if (chosen && chosen !== p.id) goal = apartGoal ? 0.3 : 0.14;
      else if (!chosen && inside && !apartGoal) goal = p.id === 'platform' ? 0.08 : p.id === 'cover' || p.id === 'base' ? 0.16 : 1;
      const [v, more] = approach(look.get(p.id)!, goal, 9, dt);
      busy = more || busy;
      look.set(p.id, v);
      const m = mats.get(p.id)!;
      m.opacity = v;
      m.depthWrite = v > 0.95;
      m.emissive = chosen === p.id ? new Color(p.color) : new Color(0);
      m.emissiveIntensity = 0.28;
    }
    for (const p of pieces) (p.spin.children[0] as Mesh).castShadow = look.get(p.id)! > 0.5;

    const plain = !inside && !apartGoal && (!chosen || chosen === 'platform');
    let more: boolean;
    [gardenSize, more] = approach(gardenSize, plain && apart < 0.02 ? 1 : 0, 10, dt);
    busy = more || busy;
    garden.visible = gardenSize > 0.01;
    garden.scale.setScalar(Math.max(gardenSize, 0.001));
    [glassSeen, more] = approach(glassSeen, plain ? 1 : apartGoal ? 0 : 0.25, 6, dt);
    busy = more || busy;
    [closer, more] = approach(closer, plain || apartGoal ? 0 : 1, 5, dt);
    busy = more || busy;
    windowGroup.visible = glassSeen > 0.01;
    sky.opacity = glassSeen;
    frameMat.opacity = glassSeen;

    frameView();
    return controls.update() || busy;
  };

  const placeLabels = () => {
    const show = apart > 0.97;
    labels.style.opacity = show ? '1' : '0';
    if (!show) return;
    const { clientWidth: w, clientHeight: h } = labels;
    const spots = parts.map(({ id }) => {
      // Of several copies, point at the one that is easiest to see.
      const at = pieces
        .filter((p) => p.id === id)
        .map((p) => {
          const mesh = p.spin.children[0] as Mesh;
          if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
          mesh.geometry.boundingBox!.getCenter(spot).applyMatrix4(mesh.matrixWorld);
          return spot.clone();
        })
        .sort((a, b) => a.distanceToSquared(camera.position) - b.distanceToSquared(camera.position))[0];
      if (id === 'base') at.z = 14;
      at.project(camera);
      return { id, x: ((at.x + 1) / 2) * w, y: ((1 - at.y) / 2) * h };
    });
    // Half the names go down each side, level with their parts where there is room.
    spots.sort((a, b) => a.x - b.x);
    const gap = w < 560 ? 24 : 34;
    const out = Math.min(w / 2 - 8, h * 0.74);
    [spots.slice(0, 5), spots.slice(5)].forEach((column, right) => {
      column.sort((a, b) => a.y - b.y);
      const ys = column.map((s) => s.y);
      for (let i = 1; i < 5; i++) ys[i] = Math.max(ys[i], ys[i - 1] + gap);
      const floor = h - (w < 560 ? 84 : 30);
      if (ys[4] > floor) ys[4] = floor;
      for (let i = 3; i >= 0; i--) ys[i] = Math.min(ys[i], ys[i + 1] - gap);
      column.forEach((s, i) => {
        const x = right ? w / 2 + out : w / 2 - out;
        const tag = names.get(s.id)!;
        // Names on the right end at the edge; names on the left start there.
        tag.style.transform = `translate(${x}px, ${ys[i]}px) translate(${right ? '-100%' : '0'}, -50%)`;
        tag.dataset.on = String(chosen === s.id);
        const line = lines.get(s.id)!;
        const from = right ? x - tag.offsetWidth : x + tag.offsetWidth;
        for (const [k, v] of Object.entries({ x1: from, y1: ys[i], x2: s.x, y2: s.y })) line.setAttribute(k, v.toFixed(1));
      });
    });
  };

  // ── Loop: runs only while something moves and the stage is on screen ──
  let frame = 0;
  let before = 0;
  let seen = true;
  let gone = false;
  const tick = (now: number) => {
    frame = 0;
    const dt = before ? Math.min((now - before) / 1000, 0.05) : 1 / 60;
    before = now;
    const busy = step(dt) || held;
    renderer.render(scene, camera);
    placeLabels();
    report();
    if (busy) wake();
    else before = 0;
  };
  function wake() {
    if (!frame && seen && !gone) frame = requestAnimationFrame(tick);
  }
  controls.addEventListener('change', wake);
  controls.addEventListener('start', wake);
  const sized = new ResizeObserver(resize);
  sized.observe(canvas.parentElement!);
  const watched = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) wake();
  });
  watched.observe(canvas);

  // ── Pointer: drag the crank to turn it, tap a part to meet it ──
  const ray = new Raycaster();
  const mouse = new Vector2();
  const aim = (e: { clientX: number; clientY: number }) => {
    const r = canvas.getBoundingClientRect();
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    ray.setFromCamera(mouse, camera);
  };
  const onGrip = (e: { clientX: number; clientY: number }) => {
    aim(e);
    grip.updateWorldMatrix(true, false);
    grip.visible = true;
    const hit = ray.intersectObject(grip, false)[0];
    grip.visible = false;
    if (!hit) return false;
    // Seen from behind, the crank is hidden by everything else.
    const front = ray.intersectObjects(pieces.map((p) => p.spin.children[0]), false)[0];
    return !front || front.object.userData.id === 'handle' || hit.distance <= front.distance;
  };
  const hub = new Vector3();
  const facePlane = new Plane();
  const hit = new Vector3();
  /** The pointer's angle around the crank's axis, in turns. */
  const angleAt = (e: { clientX: number; clientY: number }): number | null => {
    aim(e);
    hub.setFromMatrixPosition(piece('handle').holder.matrix);
    facePlane.setFromNormalAndCoplanarPoint(new Vector3(0, -1, 0), hub.clone().add(new Vector3(0, -12, 0)));
    if (Math.abs(ray.ray.direction.y) > 0.22 && ray.ray.intersectPlane(facePlane, hit)) {
      // Counter-clockwise as seen from the front, which is +X toward +Z.
      // Too near the middle, a hair's movement would read as half a turn.
      if (Math.hypot(hit.z - hub.z, hit.x - hub.x) < 6) return null;
      return Math.atan2(hit.z - hub.z, hit.x - hub.x) / TAU;
    }
    const c = hub.clone().add(new Vector3(0, -12, 0)).project(camera);
    return Math.atan2(mouse.y - c.y, (mouse.x - c.x) * camera.aspect) / TAU;
  };

  let grab: { pointer: number; angle: number | null } | null = null;
  let press: { pointer: number; x: number; y: number } | null = null;

  const down = (e: PointerEvent) => {
    if (!e.isPrimary || e.button) return;
    press = { pointer: e.pointerId, x: e.clientX, y: e.clientY };
    if (!onGrip(e)) return;
    grab = { pointer: e.pointerId, angle: angleAt(e) };
    controls.enabled = false;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
    turnsGoal = turns;
  };
  const move = (e: PointerEvent) => {
    // Once it has travelled it is a drag, even if it ends back where it began.
    if (press?.pointer === e.pointerId && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 6) press = null;
    if (grab?.pointer === e.pointerId) {
      // On a slow screen the browser hands over several moves at once. Follow
      // each one, or a quick turn of the crank gets lost between frames.
      const steps = e.getCoalescedEvents?.() ?? [];
      for (const at of steps.length ? steps : [e]) {
        const angle = angleAt(at);
        if (angle !== null && grab.angle !== null) {
          const d = angle - grab.angle;
          turns += d - Math.round(d);
        }
        grab.angle = angle;
      }
      turnsGoal = turns;
      wake();
    } else if (e.pointerType === 'mouse' && !e.buttons) {
      canvas.style.cursor = onGrip(e) ? 'grab' : pick(e) ? 'pointer' : 'default';
    }
  };
  const pick = (e: { clientX: number; clientY: number }): PartId | null => {
    aim(e);
    const solid = pieces.filter((p) => look.get(p.id)! > 0.5).map((p) => p.spin.children[0]);
    const targets = garden.visible ? [...solid, ...garden.children] : solid;
    const first = ray.intersectObjects(targets, true)[0];
    if (!first) return null;
    return (first.object.userData.id as PartId | undefined) ?? 'platform';
  };
  const up = (e: PointerEvent) => {
    if (press?.pointer === e.pointerId) {
      const tapped = e.type === 'pointerup';
      press = null;
      if (tapped) {
        const id = pick(e);
        onSelect(id === chosen ? null : id);
      }
    }
    if (grab?.pointer === e.pointerId) {
      grab = null;
      controls.enabled = true;
      canvas.style.cursor = '';
    }
  };
  // Holding the crank must not scroll the page out from under the finger.
  const touch = (e: TouchEvent) => {
    if (e.touches.length === 1 && onGrip(e.touches[0])) e.preventDefault();
  };
  // A finger swipe that scrolls the page shouldn't tilt the view on its way.
  const byFinger = (e: PointerEvent) => {
    const a = controls.getPolarAngle();
    controls.minPolarAngle = e.pointerType === 'touch' ? a : 0.35;
    controls.maxPolarAngle = e.pointerType === 'touch' ? a : 1.62;
  };
  // Capture, so the crank is claimed before the view starts to turn.
  canvas.addEventListener('pointerdown', byFinger, true);
  canvas.addEventListener('pointerdown', down, true);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('touchstart', touch, { passive: false });

  resize();
  frameView();
  wake();

  return {
    setApart(on) {
      apartGoal = on ? 1 : 0;
      wake();
    },
    setInside(on) {
      inside = on;
      wake();
    },
    select(id) {
      chosen = id;
      wake();
    },
    crank(hold) {
      held = hold;
      turnsGoal = Math.max(turnsGoal, turns) + 1;
      wake();
    },
    release() {
      held = false;
    },
    nudge(n) {
      turnsGoal += n;
      wake();
    },
    skipDays() {
      day += 3;
      // The window is at +Y. In the platform's frame, that direction turns the other way.
      const a = -turnsGoal * -PLATFORM_RATIO * TAU;
      const light = new Vector2(-Math.sin(a), Math.cos(a));
      leanGoal.lerp(light, 0.45);
      wake();
    },
    dispose() {
      gone = true;
      cancelAnimationFrame(frame);
      sized.disconnect();
      watched.disconnect();
      controls.dispose();
      canvas.removeEventListener('pointerdown', byFinger, true);
      canvas.removeEventListener('pointerdown', down, true);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
      canvas.removeEventListener('touchstart', touch);
      labels.replaceChildren();
      scene.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        o.geometry.dispose();
        for (const m of [o.material].flat()) m.dispose();
      });
      sky.map?.dispose();
      renderer.dispose();
    },
  };
}
