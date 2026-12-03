import { CH, CW, GLYPHS, type Grid } from './ascii';

/**
 * Turning the letter grid into pixels.
 *
 * WebGL does it in one draw: the grid's glyphs and colours go up as two tiny
 * textures (one texel per cell) and a shader looks each pixel's glyph up in a
 * pre-rendered atlas. The glow is a softly sampled per-cell copy of the
 * colours, weighted by how much ink each glyph has. That costs well under a
 * millisecond, so the scene can run at the display's own refresh rate.
 *
 * Without WebGL it falls back to canvas 2D: one drawImage per lit cell, then a
 * tint pass and a blurred quarter-size glow. Same look, far slower.
 */

export interface Renderer {
  /** The canvas is w x h CSS px at dpr; the grid is cols x rows. */
  resize(w: number, h: number, dpr: number, cols: number, rows: number): void;
  /** Re-render the glyph atlas (e.g. once the web font arrives). */
  rebuildAtlas(): void;
  draw(grid: Grid): void;
}

const FONT = '500 13px "IBM Plex Mono", ui-monospace, Consolas, monospace';
const GLOW = 0.9; // glow strength, added on top

/** White glyphs side by side, one CW x CH cell each, at the given dpr. */
function makeAtlas(atlas: HTMLCanvasElement, dpr: number) {
  atlas.width = Math.ceil(GLYPHS.length * CW * dpr);
  atlas.height = Math.ceil(CH * dpr);
  const a = atlas.getContext('2d', { willReadFrequently: true })!;
  a.clearRect(0, 0, atlas.width, atlas.height);
  a.setTransform(dpr, 0, 0, dpr, 0, 0);
  a.fillStyle = '#fff';
  a.font = FONT;
  a.textAlign = 'center';
  a.textBaseline = 'middle';
  for (let i = 0; i < GLYPHS.length; i++) a.fillText(GLYPHS[i], i * CW + CW / 2, CH / 2 + 1);
}

/** How much ink each glyph has, 0..1 of its cell: drives the glow. */
function glyphInk(atlas: HTMLCanvasElement) {
  const ink = new Float32Array(GLYPHS.length);
  const { data } = atlas.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, atlas.width, atlas.height);
  const cw = atlas.width / GLYPHS.length;
  for (let i = 0; i < GLYPHS.length; i++) {
    let sum = 0;
    let n = 0;
    for (let y = 0; y < atlas.height; y++) {
      for (let x = Math.round(i * cw); x < Math.round((i + 1) * cw); x++) {
        sum += data[(y * atlas.width + x) * 4 + 3];
        n++;
      }
    }
    ink[i] = n ? sum / (n * 255) : 0;
  }
  return ink;
}

export function makeRenderer(canvas: HTMLCanvasElement): Renderer | null {
  return makeGL(canvas) ?? make2D(canvas);
}

// ---------------------------------------------------------------- WebGL

const VS = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uGlyph; // one texel per cell: glyph index
uniform sampler2D uTint;  // one texel per cell: colour
uniform sampler2D uGlow;  // one texel per cell: colour x ink, linear filtered
uniform sampler2D uAtlas;
uniform vec2 uGrid;       // cols, rows
uniform vec2 uCell;       // cell size, CSS px
uniform vec2 uTap;        // glow tap offset, in texels
uniform float uDpr;
uniform float uHeight;    // canvas height, device px
uniform float uN;         // glyphs in the atlas
uniform float uGlowK;

void main() {
  vec2 css = vec2(gl_FragCoord.x, uHeight - gl_FragCoord.y) / uDpr;
  vec2 cell = floor(css / uCell);
  vec2 cuv = (cell + 0.5) / uGrid;
  float gi = floor(texture2D(uGlyph, cuv).r * 255.0 + 0.5);
  vec4 col = vec4(0.0);
  if (gi >= 1.0 && gi < uN) {
    vec2 local = clamp(css - cell * uCell, vec2(0.5 / uDpr), uCell - 0.5 / uDpr);
    float a = texture2D(uAtlas, vec2((gi * uCell.x + local.x) / (uN * uCell.x), local.y / uCell.y)).a;
    col = vec4(texture2D(uTint, cuv).rgb * a, a);
  }
  // Four bilinear taps around the pixel: a soft blob about one cell across.
  vec2 g = css / (uCell * uGrid);
  vec2 d = uTap / uGrid;
  vec4 glow = texture2D(uGlow, g + d) + texture2D(uGlow, g - d)
            + texture2D(uGlow, g + vec2(d.x, -d.y)) + texture2D(uGlow, g + vec2(-d.x, d.y));
  gl_FragColor = min(col + glow * (0.25 * uGlowK), vec4(1.0));
}`;

function makeGL(canvas: HTMLCanvasElement): Renderer | null {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
  });
  if (!gl) return null;

  const atlas = document.createElement('canvas');
  let ink = new Float32Array(GLYPHS.length);
  let glow = new Uint8Array(0);
  let dpr = 1, cols = 0, rows = 0;
  let prog: WebGLProgram | null = null;
  let tex: { glyph: WebGLTexture; tint: WebGLTexture; glow: WebGLTexture; atlas: WebGLTexture } | null = null;
  let u: Record<string, WebGLUniformLocation | null> = {};
  let lost = false;

  const texture = (filter: number) => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };

  /** Create every GL object; again after a lost context comes back. */
  const init = () => {
    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const p = gl.createProgram()!;
    gl.attachShader(p, shader(gl.VERTEX_SHADER, VS));
    gl.attachShader(p, shader(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return false;
    prog = p;
    gl.useProgram(p);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(p, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    for (const n of ['uGlyph', 'uTint', 'uGlow', 'uAtlas', 'uGrid', 'uCell', 'uTap', 'uDpr', 'uHeight', 'uN', 'uGlowK'])
      u[n] = gl.getUniformLocation(p, n);
    tex = {
      glyph: texture(gl.NEAREST),
      tint: texture(gl.NEAREST),
      glow: texture(gl.LINEAR),
      atlas: texture(gl.LINEAR),
    };
    (['glyph', 'tint', 'glow', 'atlas'] as const).forEach((k, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, tex![k]);
    });
    gl.uniform1i(u.uGlyph, 0);
    gl.uniform1i(u.uTint, 1);
    gl.uniform1i(u.uGlow, 2);
    gl.uniform1i(u.uAtlas, 3);
    gl.uniform2f(u.uCell, CW, CH);
    gl.uniform1f(u.uN, GLYPHS.length);
    gl.uniform1f(u.uGlowK, GLOW);
    // A gaussian of ~8 CSS px, matching the 2D path's blurred quarter-size copy.
    gl.uniform2f(u.uTap, 0.75, 0.35);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.disable(gl.BLEND);
    return true;
  };

  const allocate = () => {
    if (!tex) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u.uGrid, cols, rows);
    gl.uniform1f(u.uDpr, dpr);
    gl.uniform1f(u.uHeight, canvas.height);
    glow = new Uint8Array(cols * rows * 4);
    const empty = (k: 'glyph' | 'tint' | 'glow', fmt: number, n: number) => {
      gl.bindTexture(gl.TEXTURE_2D, tex![k]);
      gl.texImage2D(gl.TEXTURE_2D, 0, fmt, cols, rows, 0, fmt, gl.UNSIGNED_BYTE, new Uint8Array(cols * rows * n));
    };
    gl.activeTexture(gl.TEXTURE0);
    empty('glyph', gl.LUMINANCE, 1);
    gl.activeTexture(gl.TEXTURE1);
    empty('tint', gl.RGBA, 4);
    gl.activeTexture(gl.TEXTURE2);
    empty('glow', gl.RGBA, 4);
  };

  const uploadAtlas = () => {
    makeAtlas(atlas, dpr);
    ink = glyphInk(atlas);
    if (!tex) return;
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, tex.atlas);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
  };

  if (!init()) return null;

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault(); // ask for it back
    lost = true;
    prog = tex = null;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    u = {};
    if (!init()) return;
    lost = false;
    allocate();
    uploadAtlas();
  });

  return {
    resize(_w, _h, nd, nc, nr) {
      const atlasStale = nd !== dpr || !ink[1];
      dpr = nd; cols = nc; rows = nr;
      allocate();
      if (atlasStale) uploadAtlas();
    },
    rebuildAtlas: uploadAtlas,
    draw(grid) {
      if (lost || !tex || !prog || !cols) return;
      const { g, rgba } = grid;
      // Glow source: each cell's colour times its glyph's ink, premultiplied.
      for (let i = 0, o = 0; i < g.length; i++, o += 4) {
        const k = g[i] > 0 ? ink[g[i]] : 0;
        glow[o] = rgba[o] * k;
        glow[o + 1] = rgba[o + 1] * k;
        glow[o + 2] = rgba[o + 2] * k;
        glow[o + 3] = 255 * k;
      }
      gl.activeTexture(gl.TEXTURE0);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.LUMINANCE, gl.UNSIGNED_BYTE, new Uint8Array(g.buffer, g.byteOffset, g.length));
      gl.activeTexture(gl.TEXTURE1);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(rgba.buffer, rgba.byteOffset, rgba.length));
      gl.activeTexture(gl.TEXTURE2);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.RGBA, gl.UNSIGNED_BYTE, glow);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

// ---------------------------------------------------------------- canvas 2D

function make2D(canvas: HTMLCanvasElement): Renderer | null {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const atlas = document.createElement('canvas');
  const tint = document.createElement('canvas'); // one pixel per cell
  const glow = document.createElement('canvas'); // quarter size, blurred
  const tintCtx = tint.getContext('2d')!;
  const glowCtx = glow.getContext('2d')!;
  let w = 0, h = 0, dpr = 1;
  let image: ImageData | null = null;

  return {
    resize(nw, nh, nd, cols, rows) {
      w = nw; h = nh; dpr = nd;
      tint.width = cols;
      tint.height = rows;
      image = tintCtx.createImageData(cols, rows);
      glow.width = Math.ceil(w / 4);
      glow.height = Math.ceil(h / 4);
      makeAtlas(atlas, dpr);
    },
    rebuildAtlas: () => makeAtlas(atlas, dpr),
    draw(grid) {
      if (!image) return;
      // 1. Stamp white glyphs from the atlas.
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, w, h);
      const aw = CW * dpr;
      const ah = CH * dpr;
      const { cols, rows, g } = grid;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const gi = g[r * cols + c];
          if (gi > 0) ctx.drawImage(atlas, gi * aw, 0, aw, ah, c * CW, r * CH, CW, CH);
        }
      }

      // 2. Colour them: one pixel per cell, scaled up without smoothing.
      image.data.set(grid.rgba);
      tintCtx.putImageData(image, 0, 0);
      ctx.globalCompositeOperation = 'source-in';
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(tint, 0, 0, cols * CW, rows * CH);
      ctx.imageSmoothingEnabled = true;

      // 3. Glow: a blurred quarter-size copy added back on top.
      glowCtx.clearRect(0, 0, glow.width, glow.height);
      glowCtx.filter = 'blur(2px)';
      glowCtx.drawImage(canvas, 0, 0, glow.width, glow.height);
      glowCtx.filter = 'none';
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = GLOW;
      ctx.drawImage(glow, 0, 0, w, h);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    },
  };
}
