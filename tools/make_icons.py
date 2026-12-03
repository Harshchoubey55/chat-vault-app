"""Draws the app icons (PNG) without any image library: a teal tile, a white chat bubble, a padlock.
Run from the project folder: python tools/make_icons.py"""
import math, struct, zlib, os

TEAL = (0, 128, 105)
TEAL2 = (0, 168, 132)
WHITE = (255, 255, 255)


def sd_round_rect(x, y, cx, cy, hw, hh, r):
    qx, qy = abs(x - cx) - hw + r, abs(y - cy) - hh + r
    return math.hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - r


def sd_circle(x, y, cx, cy, r):
    return math.hypot(x - cx, y - cy) - r


def sd_tri(x, y, a, b, c):
    # signed distance to a triangle (negative inside)
    def seg(px, py, ax, ay, bx, by):
        ex, ey, wx, wy = bx - ax, by - ay, px - ax, py - ay
        t = max(0, min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey)))
        return math.hypot(wx - ex * t, wy - ey * t)
    d = min(seg(x, y, *a, *b), seg(x, y, *b, *c), seg(x, y, *c, *a))
    def side(p, q, r): return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    s1, s2, s3 = side(a, b, (x, y)), side(b, c, (x, y)), side(c, a, (x, y))
    inside = (s1 >= 0 and s2 >= 0 and s3 >= 0) or (s1 <= 0 and s2 <= 0 and s3 <= 0)
    return -d if inside else d


def shade(u, v, full):
    """u, v in 0..1. Returns an RGBA tuple."""
    x, y = u * 100, v * 100
    # tile
    if full:
        bg = TEAL2 if True else TEAL
        t = v
        col = tuple(int(TEAL2[i] * (1 - t) + TEAL[i] * t) for i in range(3))
        a = 1.0
    else:
        d = sd_round_rect(x, y, 50, 50, 46, 46, 22)
        if d > 0:
            return (0, 0, 0, 0)
        col = tuple(int(TEAL2[i] * (1 - v) + TEAL[i] * v) for i in range(3))
        a = 1.0
    s = 0.78 if full else 1.0  # maskable icons keep the art inside the safe zone
    X, Y = 50 + (x - 50) / s, 50 + (y - 50) / s
    bubble = min(sd_round_rect(X, Y, 50, 46, 30, 24, 12), sd_tri(X, Y, (30, 62), (24, 80), (46, 66)))
    if bubble <= 0:
        col = WHITE
        # padlock
        body = sd_round_rect(X, Y, 50, 52, 11, 9, 2.5)
        ring = abs(sd_circle(X, Y, 50, 40, 7.5)) - 2.6
        ring = ring if Y < 46 else 99
        hole = min(sd_circle(X, Y, 50, 51, 2.4), sd_round_rect(X, Y, 50, 55, 1.1, 3.2, 1))
        if (body <= 0 and hole > 0) or ring <= 0:
            col = TEAL
    return col + (int(a * 255),)


def render(size, full):
    ss = 3
    rows = []
    for j in range(size):
        row = bytearray([0])
        for i in range(size):
            acc = [0, 0, 0, 0]
            for sj in range(ss):
                for si in range(ss):
                    c = shade((i + (si + .5) / ss) / size, (j + (sj + .5) / ss) / size, full)
                    for k in range(3):
                        acc[k] += c[k] * c[3]
                    acc[3] += c[3]
            n = ss * ss
            al = acc[3] / n
            px = [int(acc[k] / acc[3]) if acc[3] else 0 for k in range(3)] + [int(al)]
            row += bytes(px)
        rows.append(bytes(row))
    raw = b''.join(rows)
    def chunk(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')


os.makedirs('icons', exist_ok=True)
for name, size, full in [('icon-192.png', 192, False), ('icon-512.png', 512, False), ('maskable-512.png', 512, True), ('apple-touch-icon.png', 180, True), ('favicon-32.png', 32, False)]:
    open('icons/' + name, 'wb').write(render(size, full))
    print('icons/' + name)
