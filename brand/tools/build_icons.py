#!/usr/bin/env python3
"""Browser-tab icon options B-E (monograms) plus option A (sprig) on cream. Option A on green is icons/favicon.svg.
Letters are outlined Playfair Display at the wordmark weight (545).
Writes icons/icon-<letter>-<name>-on-<green|cream>.svg, -32.png and -180.png.   Needs node + playwright for the PNGs.
Run: python3 brand/tools/build_icons.py"""
import os, subprocess, tempfile
import build_logos as B
from build_logos import pathops, transform, bounds, to_d, union, DEEP, CREAM, SAGE, BRAND, HERE, WM_WGHT

SAGE_300 = '#A7BBA1'
OPTIONS = [('a', 'sprig'), ('b', 'e'), ('c', 'de'), ('d', 'dr-e'), ('e', 'e-sprig')]

def text(s, tracking=0.0):
    """outlined Playfair Display 545 text at 1000 units/em, baseline y=0 (y down)"""
    p, items = B.layout('serif', WM_WGHT, s, 1000, 0, 0, tracking)
    return p

def fit(p, box, anchor='c'):
    """scale path uniformly to fit box (x0,y0,x1,y1), centred"""
    b = bounds(p); k = min((box[2] - box[0]) / (b[2] - b[0]), (box[3] - box[1]) / (b[3] - b[1]))
    return transform(p, (k, 0, 0, k, (box[0] + box[2]) / 2 - (b[0] + b[2]) / 2 * k, (box[1] + box[3]) / 2 - (b[1] + b[3]) / 2 * k))

def glyphs(key, S):
    """returns [(path, role)] laid out in an S x S tile; role is 'text' or 'accent'"""
    u = S / 64.0; box = lambda x0, y0, x1, y1: (x0 * u, y0 * u, x1 * u, y1 * u)
    if key == 'sprig':
        return [(fit(B.sprig_path(slits=S >= 128, slit_gain=1.25), box(8.5, 12, 55.5, 52)), 'text')]
    if key == 'e':
        return [(fit(text('E'), box(14, 11.5, 50, 52.5)), 'text')]
    if key == 'de':
        return [(fit(text('DE', -0.02), box(7.5, 16, 56.5, 48)), 'text')]
    if key == 'dr-e':
        return [(fit(text('Dr. E', -0.01), box(6, 18, 58, 46)), 'text')]
    if key == 'e-sprig':
        e = fit(text('E'), box(9, 12, 37, 52)); eb = bounds(e)
        sp = fit(B.sprig_path(slits=False), box(34, 27, 58.5, 52))
        return [(e, 'text'), (sp, 'accent')]

def svg(key, scheme, S=64, touch=False):
    fg, bg, accent = (CREAM, DEEP, SAGE_300) if scheme == 'green' else (DEEP, CREAM, SAGE)
    body = ''
    if touch:   # full-bleed square; the platform applies its own mask
        body += f'<rect width="{S}" height="{S}" fill="{bg}"/>'
        if scheme == 'cream': body += f'<rect x="{S*0.045:.2f}" y="{S*0.045:.2f}" width="{S*0.91:.2f}" height="{S*0.91:.2f}" fill="none" stroke="{DEEP}" stroke-width="{S*0.035:.2f}"/>'
    else:
        if scheme == 'cream':   # cream tile needs an edge to hold on a light tab: thin deep-green frame
            body += f'<rect x="1.5" y="1.5" width="{S-3}" height="{S-3}" rx="10.5" fill="{bg}" stroke="{DEEP}" stroke-width="3"/>'
        else:
            body += f'<rect width="{S}" height="{S}" rx="12" fill="{bg}"/>'
    for p, role in glyphs(key, S):
        body += f'<path fill="{fg if role == "text" else accent}" d="{to_d(p)}"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {S} {S}"><title>Dr. Emily</title>{body}</svg>\n'

def render(src, out, px, transparent=True):
    subprocess.run(['node', os.path.join(HERE, 'render.js'), src, out, str(px), str(px), '1'] + (['--transparent'] if transparent else []), check=True)

def main():
    icons = os.path.join(BRAND, 'icons')
    for letter, key in OPTIONS:
        for scheme in ('green', 'cream'):
            if key == 'sprig' and scheme == 'green': continue      # = favicon.svg / favicon-32.png / apple-touch-icon-180.png
            base = os.path.join(icons, f'icon-{letter}-{key}-on-{scheme}')
            open(base + '.svg', 'w').write(svg(key, scheme))
            render(base + '.svg', base + '-32.png', 32)
            with tempfile.NamedTemporaryFile('w', suffix='.svg', delete=False) as t: t.write(svg(key, scheme, 180, touch=True))
            render(t.name, base + '-180.png', 180, transparent=False); os.unlink(t.name)
            print('wrote', os.path.basename(base))

if __name__ == '__main__':
    main()
