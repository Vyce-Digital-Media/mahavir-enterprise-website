"""Generate on-brand botanical placeholder artwork (JPG) for the Mahavir home page.

These are TEMPORARY placeholders, used because stock-photo hosts are not reachable
from the build environment. Replace each file in site/public/images/stock/ with the
client's real photo of the same name (keep the name, or update src/data/home.ts).

Usage: python3 tools/gen_placeholders.py site/public/images/stock
"""
import math, random, sys, os
import cairo
import numpy as np
from PIL import Image

PAL = {
    'ivory': (0.980, 0.969, 0.941), 'cream': (0.945, 0.922, 0.867), 'sand': (0.894, 0.859, 0.776),
    'g900': (0.180, 0.396, 0.102), 'g700': (0.243, 0.471, 0.118), 'g950': (0.118, 0.267, 0.067),
    'sage': (0.596, 0.682, 0.522), 'moss': (0.420, 0.545, 0.322), 'amber': (0.769, 0.584, 0.290),
    'turmeric': (0.851, 0.659, 0.271), 'bark': (0.482, 0.376, 0.267), 'clay': (0.702, 0.494, 0.380),
}

def mix(a, b, t): return tuple(a[i] * (1 - t) + b[i] * t for i in range(3))

def background(ctx, w, h, c1, c2, rnd):
    g = cairo.RadialGradient(w * rnd.uniform(.3, .7), h * rnd.uniform(.25, .5), 0, w / 2, h / 2, max(w, h) * .85)
    g.add_color_stop_rgb(0, *c1); g.add_color_stop_rgb(1, *c2)
    ctx.set_source(g); ctx.paint()

def leaf(ctx, x, y, length, width, angle, color, vein=True, alpha=1):
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle)
    ctx.move_to(0, 0)
    ctx.curve_to(length * .25, -width, length * .75, -width * .9, length, 0)
    ctx.curve_to(length * .75, width * .9, length * .25, width, 0, 0)
    ctx.close_path()
    g = cairo.LinearGradient(0, -width, 0, width)
    g.add_color_stop_rgba(0, *mix(color, (1, 1, 1), .12), alpha)
    g.add_color_stop_rgba(1, *mix(color, (0, 0, 0), .18), alpha)
    ctx.set_source(g); ctx.fill()
    if vein:
        ctx.set_source_rgba(1, 1, 1, .22 * alpha); ctx.set_line_width(max(1, width * .06))
        ctx.move_to(length * .04, 0); ctx.curve_to(length * .4, -width * .05, length * .7, 0, length * .94, 0); ctx.stroke()
        for i in range(1, 6):
            t = i / 6; px = length * t
            for s in (-1, 1):
                ctx.move_to(px, 0); ctx.line_to(px + length * .09, s * width * .55 * math.sin(math.pi * t)); ctx.stroke()
    ctx.restore()

def sprig(ctx, x, y, length, angle, color, rnd, leaf_size=1.0, curl=0.25):
    pts = []
    for i in range(41):
        t = i / 40
        a = angle + curl * math.sin(t * math.pi * .9)
        pts.append((x + math.cos(a) * length * t, y + math.sin(a) * length * t))
    ctx.set_source_rgb(*mix(color, (0, 0, 0), .25)); ctx.set_line_width(max(2, length * .008))
    ctx.move_to(*pts[0])
    for p in pts[1:]: ctx.line_to(*p)
    ctx.stroke()
    n = rnd.randint(7, 11)
    for i in range(1, n + 1):
        t = i / (n + .5); idx = int(t * 40); px, py = pts[idx]
        a = angle + curl * math.sin(t * math.pi * .9)
        size = length * .22 * leaf_size * (1 - t * .45)
        side = 1 if i % 2 else -1
        leaf(ctx, px, py, size, size * .32, a + side * rnd.uniform(.55, .9), mix(color, PAL['sage'], rnd.uniform(0, .35)))
    leaf(ctx, *pts[-1], length * .16 * leaf_size, length * .05 * leaf_size, angle + curl * .6, color)

def bowl(ctx, cx, cy, r, fill, rim):
    ctx.save()
    ctx.arc(cx, cy + r * .08, r * 1.08, 0, 2 * math.pi); ctx.set_source_rgba(0, 0, 0, .10); ctx.fill()
    ctx.arc(cx, cy, r, 0, 2 * math.pi); ctx.set_source_rgb(*rim); ctx.fill()
    ctx.arc(cx, cy, r * .82, 0, 2 * math.pi)
    g = cairo.RadialGradient(cx - r * .2, cy - r * .2, r * .1, cx, cy, r * .82)
    g.add_color_stop_rgb(0, *mix(fill, (1, 1, 1), .25)); g.add_color_stop_rgb(1, *mix(fill, (0, 0, 0), .15))
    ctx.set_source(g); ctx.fill(); ctx.restore()

def scatter(ctx, w, h, rnd, color, n, rmin, rmax, area=None):
    x0, y0, x1, y1 = area or (0, 0, w, h)
    for _ in range(n):
        x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1); r = rnd.uniform(rmin, rmax)
        ctx.save(); ctx.translate(x, y); ctx.rotate(rnd.uniform(0, math.pi)); ctx.scale(1, rnd.uniform(.45, .8))
        ctx.arc(0, 0, r, 0, 2 * math.pi); ctx.restore()
        ctx.set_source_rgba(*mix(color, (0, 0, 0), rnd.uniform(0, .25)), rnd.uniform(.75, 1)); ctx.fill()

def root(ctx, x, y, length, angle, color, rnd):
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for k in range(3):
        ctx.set_source_rgb(*mix(color, (1, 1, 1) if k == 2 else (0, 0, 0), .12 * k))
        ctx.set_line_width(length * (.07 - .02 * k))
        ctx.move_to(x, y)
        cx1, cy1 = x + math.cos(angle + .3) * length * .4, y + math.sin(angle + .3) * length * .4
        cx2, cy2 = x + math.cos(angle - .3) * length * .7, y + math.sin(angle - .3) * length * .7
        ctx.curve_to(cx1, cy1, cx2, cy2, x + math.cos(angle) * length, y + math.sin(angle) * length); ctx.stroke()

def dropper(ctx, cx, cy, s):
    ctx.save()
    ctx.rectangle(cx - s * .32, cy - s * .2, s * .64, s * 1.0); ctx.set_source_rgba(.45, .27, .08, .92); ctx.fill()
    g = cairo.LinearGradient(cx - s * .32, 0, cx + s * .32, 0)
    g.add_color_stop_rgba(0, 1, 1, 1, .0); g.add_color_stop_rgba(.25, 1, 1, 1, .28); g.add_color_stop_rgba(.4, 1, 1, 1, 0)
    ctx.rectangle(cx - s * .32, cy - s * .2, s * .64, s * 1.0); ctx.set_source(g); ctx.fill()
    ctx.rectangle(cx - s * .16, cy - s * .38, s * .32, s * .2); ctx.set_source_rgb(.12, .12, .1); ctx.fill()
    ctx.arc(cx, cy - s * .5, s * .13, 0, 2 * math.pi); ctx.set_source_rgb(.15, .15, .13); ctx.fill()
    ctx.restore()

def flask(ctx, cx, cy, s, liquid):
    ctx.save(); ctx.set_line_width(s * .025); ctx.set_source_rgba(*PAL['g950'], .55)
    ctx.move_to(cx - s * .12, cy - s * .6); ctx.line_to(cx - s * .12, cy - s * .15)
    ctx.line_to(cx - s * .45, cy + s * .45); ctx.line_to(cx + s * .45, cy + s * .45)
    ctx.line_to(cx + s * .12, cy - s * .15); ctx.line_to(cx + s * .12, cy - s * .6)
    ctx.close_path()
    ctx.stroke_preserve(); ctx.set_source_rgba(1, 1, 1, .25); ctx.fill()
    ctx.move_to(cx - s * .3, cy + s * .18); ctx.line_to(cx + s * .3, cy + s * .18)
    ctx.line_to(cx + s * .45, cy + s * .45); ctx.line_to(cx - s * .45, cy + s * .45); ctx.close_path()
    ctx.set_source_rgba(*liquid, .85); ctx.fill(); ctx.restore()

def capsule(ctx, x, y, s, a, c1, c2):
    ctx.save(); ctx.translate(x, y); ctx.rotate(a)
    for i, c in enumerate((c1, c2)):
        ctx.new_path()
        x0 = -s if i == 0 else 0
        ctx.arc(x0 + (s * .35 if i == 0 else s - s * .35), 0, s * .35, math.pi / 2 if i == 0 else -math.pi / 2, 3 * math.pi / 2 if i == 0 else math.pi / 2)
        ctx.line_to(0, s * .35 if i == 0 else -s * .35) if False else None
        ctx.rectangle(-s * .65 if i == 0 else 0, -s * .35, s * .65, s * .7)
        ctx.set_source_rgb(*c); ctx.fill()
    ctx.restore()

def grain(path, amount=10):
    im = np.asarray(Image.open(path).convert('RGB')).astype(np.int16)
    noise = np.random.default_rng(7).normal(0, amount, im.shape[:2])[..., None]
    Image.fromarray(np.clip(im + noise, 0, 255).astype(np.uint8)).save(path, quality=84, optimize=True, progressive=True)

def vignette(ctx, w, h, strength=.28):
    g = cairo.RadialGradient(w / 2, h / 2, min(w, h) * .35, w / 2, h / 2, max(w, h) * .75)
    g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(1, 0, 0, 0, strength)
    ctx.set_source(g); ctx.paint()

# ---------- compositions ----------
def comp_hero(ctx, w, h, rnd):
    background(ctx, w, h, PAL['cream'], PAL['sand'], rnd)
    bowl(ctx, w * .55, h * .72, w * .3, PAL['turmeric'], mix(PAL['clay'], PAL['ivory'], .35))
    scatter(ctx, w, h, rnd, PAL['bark'], 40, w * .008, w * .02, (w * .1, h * .6, w * .95, h * .95))
    for _ in range(4):
        sprig(ctx, rnd.uniform(-.05, .25) * w, rnd.uniform(.85, 1.05) * h, h * rnd.uniform(.7, 1.0), rnd.uniform(-1.5, -1.0), PAL['g700'], rnd, 1.1, rnd.uniform(-.4, .4))
    sprig(ctx, w * 1.05, h * .15, w * .8, math.pi * .8, PAL['g900'], rnd, 1.0, .3)
    vignette(ctx, w, h, .22)

def comp_raw(ctx, w, h, rnd):
    background(ctx, w, h, PAL['sand'], mix(PAL['sand'], PAL['bark'], .3), rnd)
    for _ in range(14): root(ctx, rnd.uniform(0, w), rnd.uniform(0, h), w * rnd.uniform(.25, .5), rnd.uniform(0, 6.28), mix(PAL['bark'], PAL['clay'], rnd.random()), rnd)
    sprig(ctx, w * .1, h * .95, h * .6, -1.2, PAL['g700'], rnd, .9)
    vignette(ctx, w, h)

def comp_powder(ctx, w, h, rnd):
    background(ctx, w, h, PAL['ivory'], PAL['cream'], rnd)
    for (x, y, r, c) in [(.32, .35, .26, PAL['sage']), (.7, .55, .24, PAL['turmeric']), (.35, .78, .2, PAL['clay'])]:
        bowl(ctx, w * x, h * y, w * r, c, mix(PAL['ivory'], PAL['sand'], .5))
    sprig(ctx, w * .95, h * .05, w * .6, 2.3, PAL['g700'], rnd, .8)
    vignette(ctx, w, h, .18)

def comp_capsules(ctx, w, h, rnd):
    background(ctx, w, h, PAL['cream'], PAL['sand'], rnd)
    sprig(ctx, -w * .05, h * .9, h * .8, -1.1, PAL['g900'], rnd, 1.1)
    for _ in range(16):
        capsule(ctx, rnd.uniform(.35, .95) * w, rnd.uniform(.4, .95) * h, w * .07, rnd.uniform(0, 3.14), PAL['g700'], PAL['ivory'])
    vignette(ctx, w, h)

def comp_lab(ctx, w, h, rnd, liquid=PAL['g700']):
    background(ctx, w, h, mix(PAL['ivory'], PAL['sage'], .25), mix(PAL['sage'], PAL['g900'], .25), rnd)
    flask(ctx, w * .58, h * .58, w * .55, liquid)
    sprig(ctx, w * .1, h * 1.0, h * .7, -1.25, PAL['g900'], rnd, 1.0, .35)
    vignette(ctx, w, h)

def comp_oil(ctx, w, h, rnd):
    background(ctx, w, h, PAL['cream'], mix(PAL['amber'], PAL['sand'], .5), rnd)
    dropper(ctx, w * .55, h * .5, w * .38)
    scatter(ctx, w, h, rnd, PAL['bark'], 30, w * .01, w * .025, (0, h * .78, w, h))
    sprig(ctx, w * .05, h * .95, h * .55, -1.0, PAL['g700'], rnd, .9)
    vignette(ctx, w, h)

def comp_leaves(ctx, w, h, rnd, dark=False):
    background(ctx, w, h, PAL['g900'] if dark else PAL['ivory'], PAL['g950'] if dark else PAL['cream'], rnd)
    for _ in range(9 if dark else 5):
        sprig(ctx, rnd.uniform(-.1, 1.1) * w, rnd.uniform(.6, 1.15) * h, h * rnd.uniform(.5, .9), rnd.uniform(-2.2, -.9),
              mix(PAL['g700'], PAL['sage'], rnd.uniform(0, .6 if dark else .3)), rnd, 1.0, rnd.uniform(-.4, .4))
    if not dark: bowl(ctx, w * .5, h * .5, w * .16, PAL['moss'], PAL['ivory'])
    vignette(ctx, w, h, .3 if dark else .18)

def comp_forest(ctx, w, h, rnd):
    background(ctx, w, h, mix(PAL['sage'], PAL['ivory'], .3), PAL['g900'], rnd)
    for layer in range(5):
        c = mix(PAL['g950'], PAL['sage'], .6 - layer * .13)
        base = h * (.35 + layer * .13)
        ctx.move_to(0, h)
        for x in range(0, w + 40, 40):
            ctx.line_to(x, base - abs(math.sin(x * .013 + layer * 2) * h * .08) - rnd.uniform(0, h * .04))
        ctx.line_to(w, h); ctx.close_path(); ctx.set_source_rgb(*c); ctx.fill()
    sprig(ctx, w * 1.02, h * .02, w * .7, 2.4, PAL['g700'], rnd, 1.1)
    vignette(ctx, w, h, .3)

def comp_hands(ctx, w, h, rnd):
    background(ctx, w, h, PAL['cream'], mix(PAL['sand'], PAL['clay'], .3), rnd)
    ctx.save(); ctx.translate(w * .5, h * .7); ctx.scale(1, .55)
    ctx.arc(0, 0, w * .36, 0, 2 * math.pi); ctx.restore(); ctx.set_source_rgb(*mix(PAL['bark'], PAL['sand'], .35)); ctx.fill()
    scatter(ctx, w, h, rnd, PAL['moss'], 160, w * .008, w * .022, (w * .2, h * .58, w * .8, h * .82))
    for _ in range(3):
        sprig(ctx, rnd.uniform(.2, .8) * w, h * .75, h * .55, rnd.uniform(-2, -1.2), PAL['g700'], rnd, .8)
    vignette(ctx, w, h)

JOBS = {
    'stock-hero-1.jpg': (1200, 1500, comp_hero),
    'stock-cat-1.jpg': (900, 1100, comp_raw),
    'stock-cat-2.jpg': (900, 1100, comp_powder),
    'stock-cat-3.jpg': (900, 1100, comp_capsules),
    'stock-cat-4.jpg': (900, 1100, lambda c, w, h, r: comp_lab(c, w, h, r, PAL['turmeric'])),
    'stock-cat-5.jpg': (900, 1100, comp_oil),
    'stock-cat-6.jpg': (900, 1100, lambda c, w, h, r: comp_leaves(c, w, h, r, False)),
    'stock-cat-7.jpg': (900, 1100, comp_lab),
    'stock-why-1.jpg': (1200, 1400, comp_forest),
    'stock-sus-1.jpg': (1200, 900, lambda c, w, h, r: comp_leaves(c, w, h, r, True)),
    'stock-sus-2.jpg': (1200, 900, comp_hands),
    'stock-rnd-1.jpg': (1200, 1000, lambda c, w, h, r: comp_lab(c, w, h, r, PAL['g700'])),
}

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for i, (name, (w, h, fn)) in enumerate(JOBS.items()):
        surf = cairo.ImageSurface(cairo.FORMAT_RGB24, w, h); ctx = cairo.Context(surf)
        fn(ctx, w, h, random.Random(100 + i))
        png = os.path.join(out, name + '.png'); surf.write_to_png(png)
        Image.open(png).convert('RGB').save(os.path.join(out, name), quality=90); os.remove(png)
        grain(os.path.join(out, name)); print(name)
