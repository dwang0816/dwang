"""jellyfish.py - a procedural ASCII jellyfish, rendered as a 9:16 reel.

    python3 jellyfish.py                  # -> jellyfish.mp4 (20 s seamless loop)
    python3 jellyfish.py --still 7.3      # -> still_7.3.png
"""
import argparse, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from pygments import lex
from pygments.lexers import PythonLexer
from pygments.styles import get_style_by_name

# ---- canvas -----------------------------------------------------------------
W, H = 1080, 1920
FPS, DUR = 30, 20.0                 # 20 s loop: every motion divides 20 s
CW, CH = 9, 16                      # one letter cell, in pixels
COLS, ROWS = W // CW, 72            # 120 x 72 letter grid
ART_H = ROWS * CH                   # top 1152 px hold the jellyfish
BAR_H = 92
CODE_Y = ART_H + BAR_H
HANDLE = "@your.handle"
BEAT = 2.5                          # one pulse every 2.5 s -> 8 beats per loop
TAU = 2 * np.pi
RAMP = " .,:;-=+*#%@"               # dark -> bright
GLYPHS = RAMP + "|/\\'`~()"
G = {g: i for i, g in enumerate(GLYPHS)}
FONTS = "/usr/share/fonts/truetype/dejavu/"
MONO, MONO_B = FONTS + "DejaVuSansMono.ttf", FONTS + "DejaVuSansMono-Bold.ttf"
BG = np.array([5, 7, 13]) / 255
LIGHT = np.array([-0.45, 0.75, -0.5]) / np.linalg.norm([-0.45, 0.75, -0.5])


def atlas():
    f = ImageFont.truetype(MONO_B, 15)
    out = np.zeros((len(GLYPHS), CH, CW), np.float32)
    for i, g in enumerate(GLYPHS):
        im = Image.new("L", (CW, CH))
        ImageDraw.Draw(im).text((0, -1), g, font=f, fill=255)
        out[i] = np.asarray(im) / 255
    return out


def pulse(t, period=BEAT):
    """0 -> 1 fast contraction, then a slow relax; smooth and periodic."""
    ph = (np.asarray(t) / period) % 1.0
    return np.where(ph < .3, .5 - .5 * np.cos(np.pi * ph / .3),
                    .5 + .5 * np.cos(np.pi * (ph - .3) / .7))


def hsv(h, s, v):
    h = (h % 1.0) * 6
    i, f = np.floor(h).astype(int) % 6, h - np.floor(h)
    p, q, u = v * (1 - s), v * (1 - s * f), v * (1 - s * (1 - f))
    r = np.choose(i, [v, q, p, p, u, v])
    g = np.choose(i, [u, v, v, q, p, p])
    b = np.choose(i, [p, p, u, v, v, q])
    return np.stack([r, g, b], -1)


def ramp(lum):
    return np.clip((lum * (len(RAMP) - 1) + .5).astype(int), 1, len(RAMP) - 1)


class Grid:
    """A z-buffered grid of letters: nearest point wins each cell."""

    def __init__(self):
        self.z = np.full((ROWS, COLS), np.inf)
        self.g = np.full((ROWS, COLS), -1)
        self.rgb = np.zeros((ROWS, COLS, 3))
        self.sparks = 0

    def plot(self, sx, sy, z, glyph, rgb):
        c, r = (sx / CW).astype(int), (sy / CH).astype(int)
        m = (c >= 0) & (c < COLS) & (r >= 0) & (r < ROWS)
        c, r, z, glyph, rgb = c[m], r[m], z[m], glyph[m], rgb[m]
        o = np.argsort(-z)                       # far first, near overwrites
        c, r, z, glyph, rgb = c[o], r[o], z[o], glyph[o], rgb[o]
        k = z < self.z[r, c]
        self.z[r[k], c[k]] = z[k]
        self.g[r[k], c[k]] = glyph[k]
        self.rgb[r[k], c[k]] = rgb[k]


def view(P, rot, tilt=0.2):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]
    c, s = np.cos(rot), np.sin(rot)
    x, z = c * x + s * z, -s * x + c * z
    c, s = np.cos(tilt), np.sin(tilt)
    return np.stack([x, c * y + s * z, -s * y + c * z], -1)


def project(P, cx, cy, scale, D=6.0):
    k = D / (D + P[..., 2])
    return cx + P[..., 0] * scale * k, cy - P[..., 1] * scale * k, P[..., 2]


def jelly(grid, t, cx, cy, scale, hue, dim=1.0, back=0.0, period=BEAT,
          detail=1.0, n_tent=12, sparks=0):
    w = TAU * t / period
    p = pulse(t, period)
    rot = TAU * t / DUR
    a, b = 1.0 - .18 * p, .92 * (1 + .14 * p)

    # -- bell: a squashed dome that contracts on each beat
    u, ph = np.meshgrid(np.linspace(.02, 1, int(70 * detail)),
                        np.linspace(0, TAU, int(260 * detail), endpoint=False))
    r = a * np.sin(u * np.pi / 2) + .10 * u**8 * (1 - p) - .06 * p * u**6
    P = np.stack([r * np.cos(ph), b * np.cos(u * np.pi / 2), r * np.sin(ph)], -1)
    N = np.stack([P[..., 0] / a**2, P[..., 1] / b**2, P[..., 2] / a**2], -1)
    N /= np.linalg.norm(N, axis=-1, keepdims=True)
    Pv, Nv = view(P, rot), view(N, rot)
    diff = np.clip(Nv @ LIGHT, 0, 1)
    rim = (1 - np.abs(Nv[..., 2]))**2
    tex = (.8 + .2 * np.cos(16 * ph)) * (.88 + .12 * np.sin(12 * u - w))
    lum = np.clip((.3 + .55 * diff + .8 * rim) * tex + .3 * (u > .94), 0, 1)
    col = hsv(hue + .22 * P[..., 1] + .08 * np.cos(ph + w), .8 - .35 * rim,
              (.3 + .7 * lum) * dim)
    sx, sy, z = project(Pv, cx, cy, scale)
    grid.plot(sx.ravel(), sy.ravel(), z.ravel() + back, ramp(lum).ravel(),
              col.reshape(-1, 3))

    # -- oral arms: four frilly ribbons twisting under the bell
    s, v = np.meshgrid(np.linspace(0, 1, int(160 * detail)), np.linspace(-1, 1, 7))
    pts, lums, hs = [], [], []
    for k in range(4):
        lag = pulse(t - s * .5, period)
        ang = k * TAU / 4 + 1.6 * s + .5 * np.sin(3 * s - w)
        rho = .08 + .22 * s * (1 + .3 * np.sin(5 * s - w + k))
        frill = v * .09 * (.5 + s) * (1 + .5 * np.sin(20 * s - 2 * w + v))
        x = rho * np.cos(ang) - frill * np.sin(ang)
        zz = rho * np.sin(ang) + frill * np.cos(ang)
        y = -.05 - s * 1.3 * (1 + .1 * lag)
        pts.append(np.stack([x, y, zz], -1))
        lums.append(.35 + .45 * (.5 + .5 * np.sin(25 * s + 3 * v - 2 * w)))
        hs.append(hue + .07 + .1 * s)
    P, lum, hh = np.stack(pts), np.stack(lums), np.stack(hs)
    sval = np.stack([s] * 4)
    col = hsv(hh, .7, lum * (1 - .45 * sval) * .95 * dim)
    sx, sy, z = project(view(P, rot), cx, cy, scale)
    grid.plot(sx.ravel(), sy.ravel(), z.ravel() + back, ramp(lum).ravel(),
              col.reshape(-1, 3))

    # -- tentacles: hang from the rim, lag behind the pulse, sway
    s = np.linspace(0, 1, int(260 * detail))
    for k in range(n_tent):
        lag = pulse(t - s * .9, period)
        phi = k * TAU / n_tent
        rr = (1.0 - .18 * lag + .08) * (1 - .45 * s)
        x = rr * np.cos(phi) + .3 * s**1.2 * np.sin(w - 4 * s + 1.3 * k) \
            + .04 * np.sin(14 * s - 2 * w + k)
        zz = rr * np.sin(phi) + .3 * s**1.2 * np.cos(w - 3.3 * s + 1.7 * k)
        y = -s * 2.4 * (.85 + .15 * np.sin(2.3 * k)) * (1 + .12 * lag)
        sx, sy, z = project(view(np.stack([x, y, zz], -1), rot), cx, cy, scale)
        dc, dr = np.gradient(sx) / CW, np.gradient(sy) / CH
        g = np.where(np.abs(dc) < .4 * np.abs(dr), G["|"],
            np.where(np.abs(dr) < .4 * np.abs(dc), G["-"],
            np.where(dc * dr > 0, G["\\"], G["/"])))
        g = np.where(s > .88, G["'"], g)
        val = (.95 - .6 * s) * (.7 + .3 * np.sin(30 * s - 3 * w)) * dim
        grid.plot(sx, sy, z + back, g, hsv(hue + .2 + .25 * s, .6, val))

    # -- sparks: particles shed from the bell, 4 s lifetimes
    if sparks:
        rng = np.random.default_rng(7)
        su, sp = rng.uniform(.3, 1, sparks), rng.uniform(0, TAU, sparks)
        off, sh = rng.uniform(0, 4, sparks), rng.uniform(0, .15, sparks)
        age = ((t + off) % 4.0) / 4.0
        r0 = np.sin(su * np.pi / 2)
        start = np.stack([r0 * np.cos(sp), .92 * np.cos(su * np.pi / 2),
                          r0 * np.sin(sp)], -1)
        d = start + [0, .3, 0]
        d /= np.linalg.norm(d, axis=-1, keepdims=True)
        P = start + d * (.15 + .9 * age[:, None]**.7) * .8
        P[:, 1] -= .4 * age
        v = (1 - age)**1.5 * np.sin(np.pi / 2 * np.minimum(age * 5, 1))
        g = np.where(v > .7, G["*"], np.where(v > .45, G["+"],
            np.where(v > .25, G["'"], G["."])))
        sx, sy, z = project(view(P, rot), cx, cy, scale)
        grid.plot(sx, sy, z + back, g, hsv(hue + .5 + sh, .35, v * dim))
        grid.sparks = int((v > .05).sum())


def plankton(grid, t):
    rng = np.random.default_rng(3)
    n = 150
    x = rng.uniform(0, W, n)
    speed = rng.integers(1, 3, n)                  # 1 or 2 laps per loop
    y = (rng.uniform(0, ART_H, n) - t / DUR * ART_H * speed) % ART_H
    x = x + 12 * np.sin(TAU * t / DUR * 2 + rng.uniform(0, TAU, n))
    v = rng.uniform(.10, .28, n)
    grid.plot(x, y, np.full(n, 500.0), np.where(v > .22, G["`"], G["."]),
              hsv(np.full(n, .52), .5, v))


def scene(t, A):
    grid = Grid()
    hue = .55 + t / DUR                            # palette cycles once per loop
    plankton(grid, t)
    for i, (x, y, sc, per) in enumerate([(120, 250, 62, 4.0), (960, 470, 52, 5.0),
                                         (150, 860, 46, 2.5), (930, 1010, 40, 4.0)]):
        y += 26 * np.sin(TAU * t / DUR + i * 1.7)
        jelly(grid, t + i * .9, x, y, sc, hue + .3 + .1 * i, dim=.34, back=50,
              period=per, detail=.32, n_tent=7)
    cy = 400 - 48 * pulse(t - .4)                  # thrust up on each beat
    jelly(grid, t, W / 2, cy, 255, hue, sparks=70)
    return grid


def compose(grid, A):
    g = np.clip(grid.g, 0, None)
    img = A[g][..., None] * grid.rgb[:, :, None, None, :]
    img[grid.g < 0] = 0
    img = img.transpose(0, 2, 1, 3, 4).reshape(ART_H, W, 3)
    pil = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8))
    small = pil.resize((W // 4, ART_H // 4), Image.BOX)
    g1 = np.asarray(small.filter(ImageFilter.GaussianBlur(3))
                    .resize((W, ART_H), Image.BILINEAR)) / 255
    g2 = np.asarray(small.filter(ImageFilter.GaussianBlur(10))
                    .resize((W, ART_H), Image.BILINEAR)) / 255
    yy, xx = np.mgrid[0:ART_H, 0:W]
    vig = 1 - .5 * (((xx - W / 2) / W)**2 + ((yy - ART_H * .45) / ART_H)**2)
    base = BG * vig[..., None]
    out = 1 - (1 - base) * (1 - img) * (1 - 1.5 * g1) * (1 - 1.2 * g2)
    return np.clip(out, 0, 1)


def code_strip(src):
    try:
        style = get_style_by_name("one-dark")
    except Exception:
        style = get_style_by_name("monokai")
    f = ImageFont.truetype(MONO, 19)
    adv, lh = f.getlength("M"), 27
    lines = [[]]
    for tt, val in lex(src, PythonLexer()):
        for j, part in enumerate(val.split("\n")):
            if j:
                lines.append([])
            if part:
                lines[-1].append((tt, part))
    img = Image.new("RGB", (W, len(lines) * lh), (14, 17, 23))
    d = ImageDraw.Draw(img)
    for i, toks in enumerate(lines):
        y = i * lh + 3
        d.text((12, y), f"{i + 1:>3}", font=f, fill=(66, 74, 88))
        x = 70
        for tt, s in toks:
            c = style.style_for_token(tt)["color"] or "abb2bf"
            d.text((x, y), s, font=f, fill="#" + c)
            x += adv * len(s)
    a = np.asarray(img)
    return np.concatenate([a, a]), lh, len(lines)


def chrome(t, grid, strip, lh, n):
    bar = Image.new("RGB", (W, BAR_H), (17, 20, 27))
    d = ImageDraw.Draw(bar)
    f, fb = ImageFont.truetype(MONO, 21), ImageFont.truetype(MONO_B, 21)
    d.text((22, 12), "●", font=fb, fill=(94, 234, 212))
    d.text((48, 12), HANDLE, font=fb, fill=(220, 226, 235))
    d.text((W - 300, 12), "jellyfish.py  30fps", font=f, fill=(110, 120, 138))
    filled = grid.g > 0
    q = (grid.rgb[filled] * 15).astype(int)
    stats = [("beats", f"{int(t // BEAT) + 1:02d}"), ("tentacles", "12"),
             ("colours", f"{len(np.unique(q[:, 0] * 256 + q[:, 1] * 16 + q[:, 2]))}"),
             ("sparks", f"{grid.sparks:02d}"), ("letters", f"{filled.sum():,}")]
    x = 22
    for k, v in stats:
        d.text((x, 52), k, font=f, fill=(96, 106, 124))
        x += f.getlength(k + " ")
        d.text((x, 52), v, font=fb, fill=(240, 196, 110))
        x += f.getlength(v + "   ")
    d.line([(0, 0), (W, 0)], fill=(40, 46, 58), width=2)

    tab = Image.new("RGB", (W, 40), (10, 12, 17))
    d = ImageDraw.Draw(tab)
    d.rectangle([0, 0, 240, 40], fill=(14, 17, 23))
    d.text((18, 9), "jellyfish.py  ×", font=ImageFont.truetype(MONO, 18),
           fill=(200, 206, 216))
    d.text((W - 220, 9), "▶ running", font=ImageFont.truetype(MONO, 18),
           fill=(94, 234, 212))

    area = H - CODE_Y - 40
    off = int(t / DUR * n * lh)
    code = strip[off:off + area].astype(float)
    hl = 6 * lh - off % lh                        # current-line highlight
    code[max(hl, 0):hl + lh] += 14
    fade = np.ones(area)
    fade[-90:] = np.linspace(1, .15, 90)
    code *= fade[:, None, None]
    return np.concatenate([np.asarray(bar), np.asarray(tab),
                           np.clip(code, 0, 255).astype(np.uint8)])


def frame(t, A, strip, lh, n):
    grid = scene(t, A)
    art = (compose(grid, A) * 255).astype(np.uint8)
    return np.concatenate([art, chrome(t, grid, strip, lh, n)])


def soundtrack(path, sr=44100):
    t = np.arange(int(DUR * sr)) / sr
    snap = lambda f: round(f * DUR) / DUR       # whole cycles -> seamless loop
    pad = sum((.6 + .4 * np.sin(TAU * t / DUR * (i + 1) + i))
              * (np.sin(TAU * snap(f) * t) + .5 * np.sin(TAU * snap(f + .2) * t))
              for i, f in enumerate([110, 164.8, 220, 261.6, 329.6]))
    pad *= .75 + .25 * pulse(t)
    tb = t % BEAT
    thump = np.sin(TAU * 55 * tb - 8 * tb) * np.exp(-tb * 5) * (1 - np.exp(-tb * 300))
    rng = np.random.default_rng(11)
    L, R = .08 * pad + .5 * thump, .08 * pad + .5 * thump
    for t0 in rng.uniform(0, 18, 12):
        dt = np.clip(t - t0, 0, None)
        bell = (t >= t0) * np.sin(TAU * rng.choice([880, 1318.5, 1760]) * dt) \
            * np.exp(-dt * 3)
        pan = rng.uniform(.2, .8)
        L, R = L + .12 * bell * (1 - pan), R + .12 * bell * pan
    st = np.stack([L, R], -1)
    st = (st / np.abs(st).max() * .7 * 32767).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2), wf.setsampwidth(2), wf.setframerate(sr)
        wf.writeframes(st.tobytes())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="jellyfish.mp4")
    ap.add_argument("--still", type=float)
    a = ap.parse_args()
    A = atlas()
    strip, lh, n = code_strip(open(__file__).read())
    if a.still is not None:
        Image.fromarray(frame(a.still, A, strip, lh, n)).save(f"still_{a.still}.png")
        return
    soundtrack("audio.wav")
    ff = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
         "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", "audio.wav",
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt",
         "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest",
         "-movflags", "+faststart", a.out], stdin=subprocess.PIPE)
    for i in range(int(FPS * DUR)):
        ff.stdin.write(frame(i / FPS, A, strip, lh, n).tobytes())
    ff.stdin.close()
    ff.wait()


if __name__ == "__main__":
    main()
