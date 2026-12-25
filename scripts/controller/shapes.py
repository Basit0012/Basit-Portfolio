"""The controller's shapes, written as distance fields and turned into meshes. Millimetres: x right, y up, z towards you."""
import sys
import numpy as np
from scipy.ndimage import map_coordinates, spline_filter, gaussian_filter
from scipy.spatial import cKDTree

# ---------- 2D drawing ----------
def curve(points, closed=True, n=24):
    """A smooth line through the points (centripetal Catmull-Rom)."""
    p = np.array(points, float); m = len(p); out = []
    for i in range(m if closed else m - 1):
        a, b, c, d = (p[(i + k) % m] if closed else p[min(max(i + k, 0), m - 1)] for k in (-1, 0, 1, 2))
        t = [0]
        for u, v in ((a, b), (b, c), (c, d)): t.append(t[-1] + max(1e-6, np.hypot(*(v - u))) ** .5)
        s = np.linspace(t[1], t[2], n, endpoint=False)[:, None]
        L = lambda P, Q, i0, i1: (t[i1] - s) / (t[i1] - t[i0]) * P + (s - t[i0]) / (t[i1] - t[i0]) * Q
        A1, A2, A3 = L(a, b, 0, 1), L(b, c, 1, 2), L(c, d, 2, 3)
        B1, B2 = L(A1, A2, 0, 2), L(A2, A3, 1, 3)
        out.append(L(B1, B2, 1, 2))
    return np.concatenate(out)

X0, X1, Y0, Y1, G = -100, 100, -76, 76, .25
gx, gy = np.arange(X0, X1 + G, G), np.arange(Y0, Y1 + G, G)
class Map:
    """A smooth 2D map that can be read anywhere."""
    def __init__(s, v): s.c = spline_filter(v.astype(np.float64), order=3)
    def __call__(s, x, y): return map_coordinates(s.c, [(x - X0) / G, (y - Y0) / G], order=3, prefilter=False, mode='nearest')
XX, YY = np.meshgrid(gx, gy, indexing='ij')
def inside(poly):
    from matplotlib.path import Path
    return Path(poly).contains_points(np.c_[XX.ravel(), YY.ravel()]).reshape(XX.shape)
def distance(poly, soft=0):
    q = np.concatenate([poly, poly[:1]]); seg = np.hypot(*np.diff(q, axis=0).T); d = []
    for a, b, l in zip(q[:-1], q[1:], seg): d.append(a + (b - a) * np.linspace(0, 1, max(2, int(l / .05)), endpoint=False)[:, None])
    r = cKDTree(np.concatenate(d)).query(np.c_[XX.ravel(), YY.ravel()], workers=6)[0].reshape(XX.shape)
    v = np.where(inside(poly), -r, r)
    return gaussian_filter(v, soft / G) if soft else v
def mirror(right): # from the top middle to the bottom middle
    r = np.array(right, float); l = r[::-1] * [-1, 1]
    return np.concatenate([r, l[(1 if r[-1][0] == 0 else 0):(-1 if r[0][0] == 0 else None)]])

outline = curve(mirror([(0, 42.6), (18, 42.8), (33, 43.4), (43, 45), (53, 44.6), (62, 41), (70, 33.5), (75.4, 22), (78.4, 7), (79.6, -9), (79.8, -26), (77, -42), (71.5, -53), (63.5, -58), (55.5, -55.6), (50.2, -47), (46.6, -37), (42.4, -30), (35.5, -26.6), (24, -26), (0, -25.6)]))
# The dark middle: its edge runs from the touchpad, round the outside of the stick, and down the inside of the grip
dark = np.concatenate([curve([(25, 10.6), (32, 9.4), (38.6, 6), (43.2, -.5), (45.2, -9), (45.6, -18), (46.6, -27), (49.4, -36), (53.4, -46), (59.4, -55), (66, -64)], False, 20), [(66, -74)]])
dark = np.concatenate([dark, dark[::-1] * [-1, 1]])
def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def smax(a, b, k): return -smin(-a, -b, k)
def trapeze(x, y, top=34.4, low=29.6, y0=10.4, y1=44, r=5):
    """The touchpad's outline, with round lower corners and a slightly bowed lower edge."""
    ax = np.abs(x); s = (top - low) / (y1 - y0); side = (ax - (low + (y - y0) * s)) / np.hypot(1, s)
    floor = (y0 + .0011 * ax * ax) - y
    a, b = side + r, floor + r
    return np.minimum(np.maximum(a, b), 0) + np.hypot(np.maximum(a, 0), np.maximum(b, 0)) - r

M_out = Map(distance(outline, .35)); M_dark = Map(distance(dark, .35))
bump = lambda v, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
def middle_of(x, y):
    ax = np.abs(x); grip = bump(ax, 30, 62) * bump(-y, -14, 40); side = bump(ax, 26, 60)
    return -1.5 - side * 1.2 - grip * (np.maximum(0, 6 - y) * .30) - bump(y, 18, 46) * 3.2  # grips and the top edge bend away
def body(x, y, z, t=None):
    """The whole body as one smooth solid."""
    t = -M_out(x, y) if t is None else t
    ax = np.abs(x)
    grip = bump(ax, 30, 62) * bump(-y, -14, 40)        # 1 at the end of a grip
    side = bump(ax, 26, 60)
    middle = middle_of(x, y)
    front = 13.6 + side * 1.6 - grip * 1.0 - bump(y, 14, 46) * 1.8
    back = 16 + side * 4 - grip * 2.0 - (1 - side) * bump(-y, 0, 26) * 5
    w = z - middle; h = front * (w >= 0) + back * (w < 0)
    R = 15.2 - (1 - side) * 4
    q = smax(1 - t / R, 0 * t, .22) - .055
    q = np.maximum(q, 0)
    k = 2.25                                            # a little squarer than an ellipse
    return ((q ** k + (np.abs(w) / h) ** k + 1e-9) ** (1 / k) - 1) * np.minimum(R, h) * .95

# ---------- 3D pieces ----------
def grad(f, p, e=.12):
    g = np.stack([f(*(p + e * np.eye(3)[i]).T) - f(*(p - e * np.eye(3)[i]).T) for i in range(3)], 1); n = np.linalg.norm(g, axis=1, keepdims=True)
    return g / np.maximum(n, 1e-9), n[:, 0] / (2 * e)
def surface(x, y):
    lo, hi = -1., 30.
    for _ in range(40):
        m = (lo + hi) / 2
        if body(np.array([x]), np.array([y]), np.array([m]))[0] > 0: hi = m
        else: lo = m
    p = np.array([x, y, hi]); return p, grad(body, p[None])[0][0]
class Frame:
    """A place on the front: its own z points out of the surface."""
    def __init__(s, x, y, flat=0):
        s.o, n = surface(x, y); n = n * [1 - flat, 1 - flat, 1]; s.z = n / np.linalg.norm(n)
        s.x = np.cross([0, 1, 0], s.z); s.x /= np.linalg.norm(s.x); s.y = np.cross(s.z, s.x)
    def __call__(s, x, y, z): return tuple((x - s.o[0]) * a[0] + (y - s.o[1]) * a[1] + (z - s.o[2]) * a[2] for a in (s.x, s.y, s.z))
    def matrix(s): return np.stack([s.x, s.y, s.z], 1), s.o
STICK = (27.2, -9.6)
F = {'ls': Frame(-STICK[0], STICK[1], .55), 'rs': Frame(*STICK, .55), 'cross': Frame(-52.2, 19), 'face': Frame(52.2, 19), 'back': Frame(-40.4, 35.6), 'start': Frame(40.4, 35.6), 'home': Frame(0, -10.6), 'mute': Frame(0, -19.4)}
REACH = 11.2
def cyl(u, v, r): return np.hypot(u, v) - r
def pill(u, v, half, r): return np.hypot(u, np.maximum(np.abs(v) - half, 0)) - r
def arrow(u, v, grow=0):
    """One key of the D-pad, pointing at the middle from above."""
    a = np.abs(u) - 4.35; b = v - 12.9; c = (np.abs(u) * .7071 - (v - 2.3) * .7071)
    return smax(smax(a, b, 2.6), c, 2.4) - grow
def four(u, v): # the four directions
    return [(u, v), (-v, u), (-u, -v), (v, -u)]
def cut(a, b, k): return smax(a, -b, k)

def stick_well(b, f, x, y, z):
    u, v, w = f(x, y, z); r = np.hypot(u, v)
    ring = np.hypot(np.maximum(r - 15.4, 0), np.maximum(np.abs(w + 1.5) - 1.6, 0)) - .9  # a raised collar
    ring = smax(ring, 12.7 - r, .5)
    b = smin(b, ring, 1.6)
    bowl = np.sqrt(r ** 2 + (w - 1.5) ** 2) - 13.6
    return cut(b, np.minimum(bowl, np.maximum(r - 13.0, -w - 2)), .7)
def shell(x, y, z):
    t = -M_out(x, y); b = body(x, y, z, t); d = M_dark(x, y); T = trapeze(x, y)
    dk = smax(d, -(z - middle_of(x, y) + 3.5), 2)                # the dark part is on the front only
    f = smax(b, -dk + .16, .8)
    f = smax(f, -np.maximum(T - 2.35, -(z + 7)), .8)
    u, v, w = F['face'](x, y, z)
    for a, c in ((0, REACH), (REACH, 0), (0, -REACH), (-REACH, 0)): f = cut(f, np.maximum(cyl(u - a, v - c, 6.0), -w - 5), .7)
    u, v, w = F['cross'](x, y, z)
    for a, c in four(u, v): f = cut(f, np.maximum(arrow(a, c, .45), -w - 5), .7)
    for n, s in (('back', 1), ('start', -1)):
        u, v, w = F[n](x, y, z); f = cut(f, np.maximum(pill(u * .99 + s * v * .13, v, 2.6, 1.95), -w - 3), .5)
    # the slots the shoulder keys come out of
    f = cut(f, np.maximum(np.maximum(np.abs(np.abs(x) - 53) - 15.2, np.abs(z + 5.6) - 6.1), np.maximum(t - 2.6, 20 - y)), .8)
    return f
def core(x, y, z):
    t = -M_out(x, y); b = body(x, y, z, t); d = M_dark(x, y); T = trapeze(x, y)
    dk = np.maximum(d, -(z - middle_of(x, y) + 3.5))
    f = smax(b + .12, dk + .16, .8)
    f = np.minimum(f, b + 1.5)                                              # and it fills the inside of the shell
    f = smax(f, -np.maximum(T - .25, -(z + 6)), .5)
    for n in ('ls', 'rs'): f = stick_well(f, F[n], x, y, z)
    u, v, w = F['home'](x, y, z); f = cut(f, np.maximum(smax(np.abs(u) - 5.5, np.abs(v) - 5.5, 2.5), -w - 2.2), .5)
    u, v, w = F['mute'](x, y, z); f = cut(f, np.maximum(pill(v, u, 3, 1.45), -w - 2), .4)
    for i in range(-3, 4):
        for j in (0, 1):
            if j and abs(i) == 3: continue
            f = cut(f, np.maximum(cyl(x - i * 2.7, y - (5.6 - j * 2.7), .62), 4 - z), .25)
    u, v, w = F['face'](x, y, z)
    for a, c in ((0, REACH), (REACH, 0), (0, -REACH), (-REACH, 0)): f = cut(f, np.maximum(cyl(u - a, v - c, 6.1), -w - 5.2), .3)
    u, v, w = F['cross'](x, y, z)
    for a, c in four(u, v): f = cut(f, np.maximum(arrow(a, c, .5), -w - 5.2), .3)
    for n in ('back', 'start'):
        u, v, w = F[n](x, y, z); f = cut(f, np.maximum(cyl(u, v * .5, 2.4), -w - 3.2), .3)
    f = cut(f, np.maximum(np.maximum(np.abs(np.abs(x) - 53) - 15.4, np.abs(z + 5.6) - 6.3), np.maximum(t - 6, 20 - y)), .5)
    return f
def touch(x, y, z):
    b = body(x, y, z); T = trapeze(x, y)
    return smax(smax(b - .55, T + .1, 1.1), -(z + 5), .5)
def glow(x, y, z): # the light bar, down both sides of the touchpad
    b = body(x, y, z); T = trapeze(x, y)
    f = smax(smax(b + .25, np.abs(T - 1.3) - .82, .5), -(z + 4), .4)
    return smax(f, 23.5 - np.abs(x), .4)
def bumper(x, y, z): # the right one
    d = M_out(x, y); a = np.maximum(np.abs(d + .2) - 2, 0); b = np.maximum(np.abs(x - 53) - 12.4, 0); c = np.maximum(np.abs(z + 5.2 - .02 * (x - 53)) - 3.7, 0)
    return np.sqrt(a * a + b * b + c * c) - 2.25
hook = curve([(33, -10), (42, -10.6), (47.4, -10), (51.2, -10.2), (53.8, -12.2), (54.2, -15.6), (51.8, -19), (47, -22), (41, -25), (35, -27), (30.5, -23), (29.8, -15)])
def trigger(x, y, z): # the right one; its profile is drawn from the side
    s = np.interp(np.abs(x - 53.4), [0, 6, 14], [0, .25, 1.7])
    p = M_hook(y + s, z)
    a = np.abs(x - 53.4 - .05 * (y - 50)) - 12.7
    return smax(p, a, 8.5)
def button(x, y, z): # its middle is the top of the hole
    r = np.hypot(x, y); dome = z - (2.0 - r * r * .012)
    return smax(smax(r - 5.55, dome, 1.5), -z - 4, .5)
def key(x, y, z):
    top = z - (1.75 - .02 * (y - 13) ** 2 * (y < 13) * .35 - .015 * x * x)
    dent = np.sqrt(x ** 2 + (y - 8.7) ** 2 + (z - 9.3) ** 2) - 7.9
    return cut(smax(smax(arrow(x, y), top, 1.3), -z - 4, .5), dent, .8)
MARKS = {
    'triangle': lambda x, y: np.maximum(np.abs(x) * .866 + (y + .35) * .5, -(y + .35)) - 1.45,
    'circle': lambda x, y: np.hypot(x, y) - 2.62,
    'cross': lambda x, y: np.minimum(*[np.hypot(np.maximum(np.abs(a) - 2.9, 0), b) for a, b in (((x + y) * .7071, (x - y) * .7071), ((x - y) * .7071, (x + y) * .7071))]),
    'square': lambda x, y: np.hypot(np.maximum(np.abs(x) - 2.05, 0), np.maximum(np.abs(y) - 2.05, 0)) + np.minimum(np.maximum(np.abs(x), np.abs(y)) - 2.05, 0) - .15,
}
def mark(n): # drawn on top of a button
    return lambda x, y, z: smax(np.abs(MARKS[n](x, y)) - .36 if n != 'cross' else MARKS[n](x, y) - .36, np.abs(z - (2.0 - (x * x + y * y) * .012)) - .07, .08)
def tile(x, y, z): return smax(smax(smax(np.abs(x) - 1.32, np.abs(y) - 1.32, .5), z - .32, .25), -z - .5, .2)
def little(x, y, z): return smax(smax(pill(x, y, 2.6, 1.6), z - .75, .9), -z - 2.4, .4)
def home(x, y, z): return smax(smax(smax(np.abs(x) - 5.15, np.abs(y) - 5.15, 2.4), z + .15, .6), -z - 2, .3)
def mute(x, y, z): return smax(smax(pill(y, x, 3, 1.15), z - .3, .7), -z - 1.8, .3)
def cap(x, y, z): # a stick, measured from the point it leans around
    r = np.hypot(x, y); a = np.arctan2(y, x)
    grip = .16 * np.cos(a * 72) * bump(r, 8.2, 8.9) * bump(z, 12.6, 13.4) * (1 - bump(z, 16.2, 17))
    disc = np.hypot(np.maximum(r - 7.7 + grip, 0), np.maximum(np.abs(z - 14.8) - 1.05, 0)) - 1.75
    disc = cut(disc, np.sqrt(r * r + (z - 39.6) ** 2) - 23.6, 1.0)          # the dish on top
    neck = smax(r - (4.6 + .25 * np.maximum(0, z - 11) ** 2 * .3), np.abs(z - 9) - 6, .5)
    ball = smax(np.sqrt(r * r + z * z) - 11.4, -z + 1, .5)
    return smin(smin(disc, neck, 1.6), ball, 2.2)

M_hook = Map(distance(hook, .8)) # this map is over (y, z), not (x, y)

# ---------- Fields to meshes ----------
def mesh(f, lo, hi, h):
    ax = [np.arange(a, b + h, h) for a, b in zip(lo, hi)]; nx, ny, nz = map(len, ax)
    V = np.empty((nx, ny, nz), np.float32); X, Y = np.meshgrid(ax[0], ax[1], indexing='ij'); X, Y = X.ravel(), Y.ravel()
    step = 12
    for k in range(0, nz, step):
        z = ax[2][k:k + step]; n = len(z)
        V[:, :, k:k + step] = f(np.repeat(X, n), np.repeat(Y, n), np.tile(z, len(X))).reshape(nx, ny, n)
    s = V < 0; idx = np.full((nx - 1, ny - 1, nz - 1), -1, np.int32); cnt = np.zeros(idx.shape, np.int8)
    for i in (0, 1):
        for j in (0, 1):
            for k in (0, 1): cnt += s[i:nx - 1 + i, j:ny - 1 + j, k:nz - 1 + k]
    c = np.argwhere((cnt > 0) & (cnt < 8)); idx[tuple(c.T)] = np.arange(len(c))
    P = np.zeros((len(c), 3)); N = np.zeros(len(c))
    cor = np.array([(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)])
    val = np.stack([V[tuple((c + o).T)] for o in cor], 1)
    for a in range(8):
        for b in range(a + 1, 8):
            if np.abs(cor[a] - cor[b]).sum() != 1: continue
            m = (val[:, a] < 0) != (val[:, b] < 0); t = val[m, a] / (val[m, a] - val[m, b])
            P[m] += cor[a] + (cor[b] - cor[a]) * t[:, None]; N[m] += 1
    P = (c + P / N[:, None]) * h + np.array(lo)
    Q = []
    for d in range(3):
        e = np.eye(3, dtype=int)[d]; u, v = np.eye(3, dtype=int)[(d + 1) % 3], np.eye(3, dtype=int)[(d + 2) % 3]
        A = s[:nx - e[0], :ny - e[1], :nz - e[2]]; B = s[e[0]:, e[1]:, e[2]:]; q = np.argwhere(A != B)
        q = q[np.all((q - u - v) >= 0, 1) & np.all(q < np.array(idx.shape), 1)]
        a = A[tuple(q.T)]; g = lambda o: idx[tuple((q - o).T)]
        f4 = np.stack([g(u + v), g(v), g(0 * u), g(u)], 1); f4[~a] = f4[~a][:, ::-1]; Q.append(f4)
    return settle(f, P, h), np.concatenate(Q)
def settle(f, p, h=.4, times=4):
    for _ in range(times):
        n, g = grad(f, p, .06); d = f(*p.T) / np.maximum(g, .3); p = p - n * np.clip(d, -h * .5, h * .5)[:, None]
    return p

PARTS = { # name: (field, low corner, high corner, size of a step)
    'shell': (shell, (-84, -62, -40), (84, 50, 20), .42), 'core': (core, (-84, -62, -40), (84, 50, 20), .42),
    'touch': (touch, (-37, 7, -7), (37, 48, 18), .4), 'glow': (glow, (-39, 6, -6), (39, 48, 17), .3),
    'bumper': (bumper, (34, 24, -14), (74, 54, 6), .4), 'trigger': (trigger, (36, 26, -30), (72, 66, -4), .5),
    'button': (button, (-7, -7, -5), (7, 7, 4), .3), 'key': (key, (-6, 0, -5), (6, 16, 4), .3),
    'little': (little, (-3, -6, -4), (3, 6, 2), .2), 'home': (home, (-7, -7, -3), (7, 7, 2), .25), 'mute': (mute, (-6, -3, -3), (6, 3, 2), .2),
    **{n: (mark(n), (-4, -4, 1), (4, 4, 2.4), .13) for n in MARKS}, 'tile': (tile, (-2, -2, -1), (2, 2, 1), .12),
    'cap': (cap, (-12, -12, 0), (12, 12, 19), .3),
}
