#!/usr/bin/env python3
"""Overlay the rebuilt sign (logo/sign-office-door.svg) on the supplied artwork and write comparison images.
red = artwork only, blue = rebuilt only, dark = both.   Requires: pillow, numpy, node + playwright."""
import os, subprocess, numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); BRAND = os.path.dirname(HERE); ROOT = os.path.dirname(BRAND)
ART = os.path.join(ROOT, 'reference/brand/office-door-sign.png'); OUT = os.path.join(BRAND, 'compare')
tmp = os.path.join(OUT, '_rebuilt.png')
subprocess.run(['node', os.path.join(HERE, 'render.js'), os.path.join(BRAND, 'logo/sign-office-door.svg'), tmp, '1448', '1086'], check=True)
art = np.asarray(Image.open(ART).convert('RGB')).astype(float); new = np.asarray(Image.open(tmp).convert('RGB')).astype(float)
cream = np.array([254, 252, 243.]); deep = np.array([0x38, 0x4E, 0x31], float)
def ink(im, sage_gain=1.0):
    # coverage 0..1: projection on the cream->deep axis; sage elements (lighter) are boosted to full coverage
    t = ((im - cream) @ (deep - cream)) / ((deep - cream) @ (deep - cream)); return np.clip(t, 0, 1)
a, b = ink(art), ink(new)
# sage sprig/rules project to ~0.6 on the deep axis: normalise that band so both layers read as solid
band = (slice(430, 566), slice(150, 1300)); a[band] = np.clip(a[band] / 0.62, 0, 1); b[band] = np.clip(b[band] / 0.62, 0, 1)
both = np.minimum(a, b); ao = a - both; bo = b - both
ov = np.ones(art.shape); ov[..., 0] = 1 - both * .85 - bo * .9; ov[..., 1] = 1 - both * .85 - ao * .8 - bo * .35; ov[..., 2] = 1 - both * .85 - ao * .8
ov = Image.fromarray((np.clip(ov, 0, 1) * 255).astype(np.uint8))
ov.save(os.path.join(OUT, 'overlay-office-door.png'))
def iou(box):
    x0, y0, x1, y1 = box; A = a[y0:y1, x0:x1]; B = b[y0:y1, x0:x1]; return np.minimum(A, B).sum() / np.maximum(A, B).sum()
regions = {'whole sign': (0, 0, 1448, 1086), 'frame': None, 'wordmark': (150, 225, 1300, 425), 'sprig': (630, 430, 815, 565), 'rules + sprig': (150, 430, 1300, 566),
           'name line': (80, 585, 1370, 705), 'descriptor': (95, 725, 1360, 812), 'url': (480, 850, 970, 925)}
lines = []
for k, v in regions.items():
    if v: lines.append(f'{k:14s} IoU {iou(v):.3f}')
open(os.path.join(OUT, 'overlap-scores.txt'), 'w').write('\n'.join(lines) + '\n'); print('\n'.join(lines))
# zoomed crops (2x) of overlay, and side-by-side artwork | rebuilt
crops = {'wordmark': (150, 225, 1300, 425), 'sprig-rules': (480, 420, 970, 575), 'name': (80, 585, 1370, 705), 'descriptor-url': (95, 725, 1360, 930)}
for k, (x0, y0, x1, y1) in crops.items():
    c = ov.crop((x0, y0, x1, y1)); c = c.resize((c.size[0] * 2, c.size[1] * 2), Image.LANCZOS); c.save(os.path.join(OUT, f'overlay-{k}.png'))
    A = Image.open(ART).convert('RGB').crop((x0, y0, x1, y1)); B = Image.open(tmp).convert('RGB').crop((x0, y0, x1, y1))
    s = Image.new('RGB', (A.size[0], A.size[1] * 2 + 6), 'white'); s.paste(A, (0, 0)); s.paste(B, (0, A.size[1] + 6)); s.save(os.path.join(OUT, f'pair-{k}.png'))
A = Image.open(ART).convert('RGB'); B = Image.open(tmp).convert('RGB')
s = Image.new('RGB', (1448 * 2 + 20, 1086), 'white'); s.paste(A, (0, 0)); s.paste(B, (1468, 0)); s.save(os.path.join(OUT, 'side-by-side-office-door.png'))
os.remove(tmp)
