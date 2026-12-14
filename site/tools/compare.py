#!/usr/bin/env python3
"""Count the pixels that differ between the 0.4.2 preview's pictures and the production build's.
Called by shots.mjs. A pixel "differs" when any channel is more than 12/255 apart."""
import json, pathlib, sys
from PIL import Image, ImageChops

out = pathlib.Path(sys.argv[1])
jobs = json.loads((out / 'jobs.json').read_text())

def differing(a, b):
    if a.size != b.size:
        w, h = min(a.width, b.width), min(a.height, b.height)
        a, b = a.crop((0, 0, w, h)), b.crop((0, 0, w, h))
    d = ImageChops.difference(a.convert('RGB'), b.convert('RGB')).convert('L').point(lambda v: 255 if v > 12 else 0)
    n = d.histogram()[255]
    return n, a.width * a.height, d.getbbox()

bad = 0
for j in jobs:
    key = j['key']
    if j['mode'] == 'on':
        worst = []
        for i in range(j['sections']):
            a = Image.open(out / f'{key}-old-{i:02d}.png'); b = Image.open(out / f'{key}-new-{i:02d}.png')
            n, t, _ = differing(a, b)
            worst.append((100 * n / t, i))
        worst.sort(reverse=True)
        same = sum(1 for p, _ in worst if p < 0.05)
        print(f'{key:22s} moving: {len(worst)} screens, {same} identical; most different: ' + ', '.join(f'screen {i:02d} {p:.1f}%' for p, i in worst[:4] if p >= 0.05))
        continue
    a = Image.open(out / f'{key}-old.png'); b = Image.open(out / f'{key}-new.png')
    line = []
    for name, top, bottom in j['sections']:
        if bottom <= top: continue
        n, t, box = differing(a.crop((0, top, a.width, bottom)), b.crop((0, top, b.width, bottom)))
        if n:
            line.append(f'{name}: {n} px ({100 * n / t:.3f}%) at {box}')
            if 'legal' not in name: bad += 1
    size = '' if a.size == b.size else f' size {a.size} -> {b.size};'
    print(f'{key:22s}{size} ' + (' | '.join(line) if line else 'identical in every section'))
print('Still pages: every section outside the footer legal row is identical.' if not bad else f'{bad} section(s) differ outside the footer legal row')
