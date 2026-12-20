"""Generates public/og.png (1200x630), the link-preview card. Run: python3 scripts/make-og.py
Needs Pillow and macOS system fonts; adjust the font paths on other systems."""
import math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

S = 2  # supersample
W, H = 1200 * S, 630 * S
INK, OLIVE, LIME, SAGE, ORANGE = '#3D4127', '#636B2F', '#D4DE95', '#BAC095', '#e8672a'

def font(path, size, idx=0):
    return ImageFont.truetype(path, size * S, index=idx)

SER = '/System/Library/Fonts/Supplemental/Georgia.ttf'
SERI = '/System/Library/Fonts/Supplemental/Georgia Italic.ttf'
SANS = '/System/Library/Fonts/HelveticaNeue.ttc'
MONO = '/System/Library/Fonts/Menlo.ttc'

# background: sage gradient with a lime glow top-right and olive glow bottom-left
img = Image.new('RGB', (W, H), SAGE)
px = img.load()
def hexrgb(h): h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
top, bot, lime, olive = hexrgb(SAGE), hexrgb('#aeb584'), hexrgb(LIME), hexrgb(OLIVE)
for y in range(H):
    t = y / H
    base = tuple(top[i] + (bot[i] - top[i]) * t for i in range(3))
    for x in range(W):
        gl = max(0, 1 - math.hypot((x - W * 0.82) / (W * 0.55), (y - H * 0.08) / (H * 0.6))) * 0.85
        go = max(0, 1 - math.hypot((x - 0) / (W * 0.6), (y - H) / (H * 0.6))) * 0.35
        px[x, y] = tuple(int(base[i] * (1 - gl - go * 0.5) + lime[i] * gl + olive[i] * go * 0.5) for i in range(3))

d = ImageDraw.Draw(img, 'RGBA')

# particle orb
random.seed(7)
cx, cy, R = 925 * S, 330 * S, 235 * S
N = 3600
golden = math.pi * (3 - math.sqrt(5))
rot, tilt = 0.9, 0.38
pts = []
for i in range(N):
    y = 1 - 2 * (i + 0.5) / N
    r = math.sqrt(1 - y * y)
    x, z = math.cos(i * golden) * r, math.sin(i * golden) * r
    x2, z2 = x * math.cos(rot) + z * math.sin(rot), -x * math.sin(rot) + z * math.cos(rot)
    y3, z3 = y * math.cos(tilt) - z2 * math.sin(tilt), y * math.sin(tilt) + z2 * math.cos(tilt)
    persp = 1 / (1.25 - z3 * 0.32)
    pts.append((z3, cx + x2 * R * persp, cy + y3 * R * persp))
pts.sort()
for z3, X, Y in pts:
    q = random.random()
    col = ORANGE if q < 0.09 else (INK if q < 0.45 else (OLIVE if q < 0.75 else LIME))
    s = (1.2 + random.random() ** 2 * 2.6) * S * (0.75 + 0.25 * (z3 + 1))
    a = 110 if z3 < 0 else 235
    rgb = hexrgb(col)
    d.rectangle([X - s / 2, Y - s / 2, X + s / 2, Y + s / 2], fill=rgb + (a,))

# text
def pill(x, y, text, bg, fg):
    f = font(MONO, 17)
    tw = d.textlength(text, font=f)
    pad = 16 * S
    d.rounded_rectangle([x + 4 * S, y + 4 * S, x + tw + 2 * pad + 4 * S, y + 46 * S + 4 * S], 24 * S, fill=INK)
    d.rounded_rectangle([x, y, x + tw + 2 * pad, y + 46 * S], 24 * S, fill=bg, outline=INK, width=2 * S)
    d.text((x + pad, y + 23 * S), text, font=f, fill=fg, anchor='lm')
    return x + tw + 2 * pad + 18 * S

x = 70 * S
x = pill(x, 64 * S, 'MBA · IIM LUCKNOW', ORANGE, INK)
x = pill(x, 64 * S, 'EX-PWC ADVISORY', LIME, INK)

d.text((66 * S, 150 * S), 'Manik', font=font(SER, 168), fill=INK)
d.text((66 * S, 318 * S), 'Bodamwad', font=font(SERI, 168), fill=INK)
d.text((72 * S, 520 * S), 'AI systems you can measure, afford and trust.', font=font(SANS, 31), fill=INK)
d.text((72 * S, 574 * S), '3 PyPI libraries  ·  8,000+ downloads  ·  4 live apps', font=font(MONO, 19), fill=OLIVE)

img = img.resize((1200, 630), Image.LANCZOS)
img.save('public/og.png', optimize=True)
print('saved public/og.png')
