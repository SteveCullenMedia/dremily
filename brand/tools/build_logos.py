#!/usr/bin/env python3
"""Build the Dr. Emily logo SVGs from fitted constants.

All geometry is expressed in "door-sign pixels": the coordinate system of
reference/brand/office-door-sign.png (1448 x 1086), the canonical artwork.
Text is converted to outlines, so the SVGs do not depend on font loading.

Requires: fonttools, uharfbuzz, skia-pathops   (pip install fonttools uharfbuzz skia-pathops)
Run:      python3 brand/tools/build_logos.py
"""
import io, os, json, math
import numpy as np
import uharfbuzz as hb
import pathops
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

HERE = os.path.dirname(os.path.abspath(__file__))
BRAND = os.path.dirname(HERE)
SRC = {'serif': os.path.join(BRAND, 'fonts/src/PlayfairDisplay[wght].ttf'),
       'sans': os.path.join(BRAND, 'fonts/src/Jost[wght].ttf')}

# ---------------------------------------------------------------- colours
DEEP, SAGE, CREAM = '#384E31', '#627B5A', '#FEFCF3'
SAGE_ON_DARK = '#A7BBA1'          # sage-300: sprig + rules on deep green (addition)

# ---------------------------------------------------------------- fitted constants (door-sign px)
CX = 724.0                        # vertical axis of symmetry of the sign
CAP = 155.75                      # wordmark cap height   (art: 248.1 -> 403.9)
WM_BASE = 403.9                   # wordmark baseline
WM_WGHT = 545                     # Playfair Display weight matching the stem (27.6 px at this cap height)
# ink centres of D R . E M I L Y measured in the artwork
WM_CENTRES = [250.5, 408.5, 510.6, 660.0, 830.0, 973.0, 1084.5, 1200.0]
# The artwork's E, L and Y are wider than Playfair Display's (ratios 0.92, 0.94, 0.87). They are widened part of the
# way in the outlined logo only, so the wordmark stays flush with the rule ends as on the signs. Other letters: 1.0.
WM_XSCALE = {'E': 1.05, 'L': 1.04, 'Y': 1.09}
WM_PERIOD_SCALE = 0.88            # artwork full stop is 30.4 px across; Playfair's is 34.5 px
RULE_Y, RULE_T = 497.8, 6.0       # rule centre line and thickness
RULE_X = (176.0, 610.0, 838.0, 1272.0)
SPRIG_ORIGIN = (630.0, 430.0)
NAME = dict(text='Emily Wojniak-Heselton, PhD', wght=520, size=102.68, base=675.5, tracking=-0.0458, wordspace=0.053)
# capscale: the artwork's capitals are as tall as its ascenders; Jost's are ~8 % shorter, so P, E, T are enlarged in the outlined logo only
DESC = dict(text='Psychological Evaluations • Therapy', wght=385, size=64.5, base=790.4, tracking=0.1143, wordspace=0.016, capscale=1.08)
URL = dict(text='dremilypsych.com', wght=385, size=59.5, base=906.9, tracking=0.1079, wordspace=0.0)
BULLET_D = 15.0                   # bullet diameter; centre sits 24.4 px above the descriptor baseline
BULLET_RISE = 24.4
FRAME = dict(x0=32.0, y0=56.9, x1=1416.0, y1=1028.1, t=24.5)
CLEAR = 0.5 * CAP                 # clear space baked into the logo-* viewBoxes

# sprig: fitted parametric shapes (local px, origin = SPRIG_ORIGIN) -- see brand/README.md
SPRIG = json.loads('''{"x": [14.37, 119.72, 50.13, 92.15, 119.32, 54.18, 5.75, 5.11, 4.59, 38.09, 102.13, 42.19, 94.84, 6.53, 4.25, 72.11, 80.62, 80.14, 74.35, 5.25, 4.07, 79.67, 68.78, 80.43, 78.84, 4.72, 4.28, 45.56, 98.39, 63.79, 104.05, 5.11, 2.51],
"leaves": [[39.13, 89.56, 60.66, 25.72, 0.31, 0.26, 0.77, 0.23, 0.34, 0.27, 0.64, 0.22], [77.63, 67.6, 107.1, 11.97, 0.26, 0.25, 0.78, 0.21, 0.41, 0.25, 0.65, 0.23], [115.4, 57.16, 173.8, 14.03, 0.27, 0.29, 0.67, 0.22, 0.16, 0.26, 0.61, 0.25], [83.25, 81.0, 150.83, 83.37, 0.57, 0.23, 0.62, 0.23, 0.33, 0.25, 0.75, 0.22], [52.34, 98.95, 114.48, 116.21, 0.38, 0.29, 0.72, 0.21, 0.41, 0.25, 0.66, 0.22]],
"slits": [[146.53, 33.93, 123.19, 50.42, 1.47], [95.13, 34.83, 85.65, 55.34, 1.46], [53.11, 49.14, 45.61, 75.89, 1.57], [105.23, 79.37, 123.05, 82.18, 1.52], [67.08, 102.51, 89.81, 109.57, 1.45]]}''')
PETIOLE_LEAVES = [0, 1, 3, 4]

# ---------------------------------------------------------------- fonts
_cache = {}
def inst(fam, wght):
    k = (fam, wght)
    if k not in _cache:
        f = instantiateVariableFont(TTFont(SRC[fam]), {'wght': wght})
        b = io.BytesIO(); f.save(b); data = b.getvalue()
        f = TTFont(io.BytesIO(data))
        _cache[k] = (f, hb.Font(hb.Face(data)), f.getGlyphSet())
    return _cache[k]

def gbounds(fam, wght, g):
    f, _, gs = inst(fam, wght); bp = BoundsPen(gs); gs[g].draw(bp); return bp.bounds

def gpath(fam, wght, g, m):
    """glyph outline as a pathops.Path under affine m=(a,b,c,d,e,f)"""
    f, _, gs = inst(fam, wght); p = pathops.Path(); gs[g].draw(TransformPen(p.getPen(glyphSet=gs), m)); return p

def layout(fam, wght, text, size, x0, base, tracking=0.0, wordspace=0.0, features=None, skip='', capscale=1.0):
    """Shape with HarfBuzz (kerning on) and return (path, ink_x0, ink_x1, per-glyph list)."""
    f, hf, gs = inst(fam, wght); sc = size / f['head'].unitsPerEm
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(hf, buf, features or {})
    x = x0; out = pathops.Path(); items = []
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        g = f.getGlyphName(info.codepoint); ch = text[info.cluster]; b = gbounds(fam, wght, g)
        k = sc * (capscale if ch.isupper() else 1.0)
        if b:
            ix0, ix1 = x + (pos.x_offset + b[0]) * k, x + (pos.x_offset + b[2]) * k
            items.append(dict(ch=ch, g=g, x=x + pos.x_offset * k, ix0=ix0, ix1=ix1))
            if ch not in skip:
                out.addPath(gpath(fam, wght, g, (k, 0, 0, -k, x + pos.x_offset * k, base)))
        x += pos.x_advance * k + tracking * size + (wordspace * size if ch == ' ' else 0)
    return out, items

def centred(fam, spec, features=None, skip=''):
    cs = spec.get('capscale', 1.0)
    _, items = layout(fam, spec['wght'], spec['text'], spec['size'], 0, spec['base'], spec['tracking'], spec['wordspace'], features, capscale=cs)
    mid = (items[0]['ix0'] + items[-1]['ix1']) / 2
    return layout(fam, spec['wght'], spec['text'], spec['size'], CX - mid, spec['base'], spec['tracking'], spec['wordspace'], features, skip, cs)

# ---------------------------------------------------------------- path helpers
def fmt(v): return ('%.2f' % v).rstrip('0').rstrip('.')

def to_d(path):
    sp = SVGPathPen(None, ntos=fmt); path.draw(sp); return sp.getCommands()

def union(*paths):
    out = pathops.Path()
    for p in paths: out.addPath(p)
    out.simplify(fix_winding=True, keep_starting_points=False)
    return out

def rect(x0, y0, x1, y1):
    p = pathops.Path(); pen = p.getPen()
    pen.moveTo((x0, y0)); pen.lineTo((x1, y0)); pen.lineTo((x1, y1)); pen.lineTo((x0, y1)); pen.closePath(); return p

def circle(cx, cy, r):
    k = 0.5522847498 * r; p = pathops.Path(); pen = p.getPen()
    pen.moveTo((cx + r, cy)); pen.curveTo((cx + r, cy + k), (cx + k, cy + r), (cx, cy + r))
    pen.curveTo((cx - k, cy + r), (cx - r, cy + k), (cx - r, cy)); pen.curveTo((cx - r, cy - k), (cx - k, cy - r), (cx, cy - r))
    pen.curveTo((cx + k, cy - r), (cx + r, cy - k), (cx + r, cy)); pen.closePath(); return p

def transform(path, m):
    out = pathops.Path(); path.draw(TransformPen(out.getPen(), m)); return out

def bounds(path):
    bp = BoundsPen(None); path.draw(bp); return bp.bounds

# ---------------------------------------------------------------- sprig
def _ribbon(pen_path, A, C, E, w0, wm, w1):
    """Tapered ribbon along the quadratic A-C-E; each side drawn as a quadratic through its mid sample."""
    A, C, E = map(np.array, (A, C, E))
    def side(sign):
        pts = []
        for u, w in ((0, w0), (0.5, wm), (1, w1)):
            c = (1 - u) ** 2 * A + 2 * (1 - u) * u * C + u ** 2 * E
            d = 2 * (1 - u) * (C - A) + 2 * u * (E - C); d = d / np.hypot(*d)
            pts.append(c + sign * np.array([-d[1], d[0]]) * w / 2)
        return pts
    l, r = side(1), side(-1)
    pen = pen_path.getPen()
    pen.moveTo(tuple(l[0])); pen.qCurveTo(tuple(2 * l[1] - (l[0] + l[2]) / 2), tuple(l[2]))
    pen.lineTo(tuple(r[2])); pen.qCurveTo(tuple(2 * r[1] - (r[0] + r[2]) / 2), tuple(r[0])); pen.closePath()

def _leaf_ctrl(p):
    B = np.array(p[0:2]); T = np.array(p[2:4]); v = T - B; L = np.hypot(*v); n = np.array([-v[1], v[0]]) / L
    a1, h1, a2, h2, b1, g1, b2, g2 = p[4:12]
    return B, B + a1 * v + h1 * L * n, B + a2 * v + h2 * L * n, T, B + b2 * v - g2 * L * n, B + b1 * v - g1 * L * n

def sprig_path(slits=True, slit_gain=1.0):
    """Sprig in local coordinates (185 x 135 box). Returns one unioned outline with the midrib slits cut out."""
    x = SPRIG['x']; parts = []
    stem = pathops.Path(); _ribbon(stem, x[0:2], x[2:4], x[4:6], x[6], x[7], x[8]); parts.append(stem)
    for j, k in enumerate(PETIOLE_LEAVES):
        q = x[9 + 6 * j: 15 + 6 * j]; lf = SPRIG['leaves'][k]
        E = np.array(lf[0:2]) + 0.10 * (np.array(lf[2:4]) - np.array(lf[0:2]))
        p = pathops.Path(); _ribbon(p, q[0:2], q[2:4], E, q[4], (q[4] + q[5]) / 2, q[5]); parts.append(p)
    for lf in SPRIG['leaves']:
        B, c1, c2, T, c3, c4 = _leaf_ctrl(lf); p = pathops.Path(); pen = p.getPen()
        pen.moveTo(tuple(B)); pen.curveTo(tuple(c1), tuple(c2), tuple(T)); pen.curveTo(tuple(c3), tuple(c4), tuple(B)); pen.closePath(); parts.append(p)
    body = union(*parts)
    if not slits: return body
    cut = pathops.Path()
    for ax, ay, bx, by, w in SPRIG['slits']:
        a, b = np.array([ax, ay]), np.array([bx, by]); v = b - a; L = np.hypot(*v); n = np.array([-v[1], v[0]]) / L
        m = (a + b) / 2; h = w * 1.5 * slit_gain        # lens: mean width w  ->  control offset 1.5 w
        pen = cut.getPen(); pen.moveTo(tuple(a)); pen.qCurveTo(tuple(m + n * h), tuple(b)); pen.qCurveTo(tuple(m - n * h), tuple(a)); pen.closePath()
    return pathops.op(body, cut, pathops.PathOp.DIFFERENCE, fix_winding=True)

# ---------------------------------------------------------------- elements (door-sign coordinates)
def wordmark_path():
    f, hf, gs = inst('serif', WM_WGHT); sc = CAP / gbounds('serif', WM_WGHT, 'H')[3]; cmap = f.getBestCmap()
    out = pathops.Path(); edges = []
    for ch, cx in zip('DR.EMILY', WM_CENTRES):
        g = cmap[ord(ch)]; b = gbounds('serif', WM_WGHT, g); s = sc * (WM_PERIOD_SCALE if ch == '.' else 1.0)
        sx = s * WM_XSCALE.get(ch, 1.0); tx = cx - (b[0] + b[2]) / 2 * sx
        out.addPath(gpath('serif', WM_WGHT, g, (sx, 0, 0, -s, tx, WM_BASE)))
    return out, sc * f['head'].unitsPerEm

def rules_path():
    a, b, c, d = RULE_X; y0, y1 = RULE_Y - RULE_T / 2, RULE_Y + RULE_T / 2
    p = rect(a, y0, b, y1); p.addPath(rect(c, y0, d, y1)); return p

def sprig_door(**kw):
    return transform(sprig_path(**kw), (1, 0, 0, 1, SPRIG_ORIGIN[0], SPRIG_ORIGIN[1]))

def name_path():
    # the artwork's hyphen is shorter and heavier (25.5 x 7 px) than Playfair's; drawn to the artwork's size
    p, items = centred('serif', NAME, skip='-')
    k = [n for n, i in enumerate(items) if i['ch'] == '-'][0]; cx = (items[k - 1]['ix1'] + items[k + 1]['ix0']) / 2   # centred between k and H
    p.addPath(rect(cx - 12.75, NAME['base'] - 33.5, cx + 12.75, NAME['base'] - 26.5)); return p

def desc_path():
    p, items = centred('sans', DESC, {'ss01': True}, skip='•')
    b = [i for i in items if i['ch'] == '•'][0]
    p.addPath(circle((b['ix0'] + b['ix1']) / 2, DESC['base'] - BULLET_RISE, BULLET_D / 2)); return p

def url_path(): return centred('sans', URL, {'ss01': True})[0]

def frame_path():
    F = FRAME; outer = rect(F['x0'], F['y0'], F['x1'], F['y1'])
    inner = rect(F['x0'] + F['t'], F['y0'] + F['t'], F['x1'] - F['t'], F['y1'] - F['t'])
    return pathops.op(outer, inner, pathops.PathOp.DIFFERENCE, fix_winding=True)

# ---------------------------------------------------------------- SVG writer
def svg(view, layers, title, desc=None, bg=None, extra=''):
    """layers: list of (pathops.Path, fill). view: (x0,y0,x1,y1) in source coords; output is re-origined to 0,0."""
    x0, y0, x1, y1 = view; w, h = x1 - x0, y1 - y0
    body = ''
    if bg: body += f'<rect width="{fmt(w)}" height="{fmt(h)}" fill="{bg}"{extra}/>'
    for p, fill in layers:
        body += f'<path fill="{fill}" d="{to_d(transform(p, (1, 0, 0, 1, -x0, -y0)))}"/>'
    d = f'<desc>{desc}</desc>' if desc else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {fmt(w)} {fmt(h)}" width="{fmt(w)}" height="{fmt(h)}" role="img" aria-label="{title}">'
            f'<title>{title}</title>{d}{body}</svg>\n')

def pad(b, m): return (b[0] - m, b[1] - m, b[2] + m, b[3] + m)

def ubounds(*paths):
    bs = [bounds(p) for p in paths]
    return (min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs))

SCHEMES = {            # suffix: (text colour, accent colour)
    '': (DEEP, SAGE),                         # primary: as supplied artwork
    '-cream': (CREAM, SAGE_ON_DARK),          # reversed, for deep-green backgrounds
    '-mono-green': (DEEP, DEEP),
    '-mono-cream': (CREAM, CREAM),
    '-mono': ('currentColor', 'currentColor'),  # inline use; inherits CSS color
}

def write(name, text):
    path = os.path.join(BRAND, name); os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w').write(text); print('wrote', name, len(text))

def main():
    wm, wm_size = wordmark_path(); rules = rules_path(); sprig = sprig_door()
    name, desc, url, frame = name_path(), desc_path(), url_path(), frame_path()
    meta = dict(wordmark_font_size=wm_size)

    # --- logo-wordmark: wordmark + rule-sprig-rule
    view = pad(ubounds(wm, rules, sprig), CLEAR)
    for sfx, (tc, ac) in SCHEMES.items():
        write(f'logo/logo-wordmark{sfx}.svg', svg(view, [(wm, tc), (union(rules, sprig), ac)], 'Dr. Emily'))
    meta['logo-wordmark'] = view

    # --- logo-full: + name line + descriptor
    view = pad(ubounds(wm, rules, sprig, name, desc), CLEAR)
    for sfx, (tc, ac) in SCHEMES.items():
        write(f'logo/logo-full{sfx}.svg', svg(view, [(union(wm, name, desc), tc), (union(rules, sprig), ac)],
              'Dr. Emily — Emily Wojniak-Heselton, PhD. Psychological Evaluations • Therapy'))
    meta['logo-full'] = view

    # --- logo-horizontal (addition): sprig to the left of the wordmark on one line
    sp = sprig_path(); sb = bounds(sp); s = 1.12 * CAP / (sb[3] - sb[1])
    wb = bounds(wm); gap = 0.34 * CAP
    cy = WM_BASE - CAP / 2
    sph = transform(sp, (s, 0, 0, s, wb[0] - gap - sb[2] * s, cy - (sb[1] + sb[3]) / 2 * s))
    view = pad(ubounds(wm, sph), CLEAR)
    for sfx, (tc, ac) in SCHEMES.items():
        write(f'logo/logo-horizontal{sfx}.svg', svg(view, [(wm, tc), (sph, ac)], 'Dr. Emily'))
    meta['logo-horizontal'] = view

    # --- mark-sprig: sprig alone (tight box + 8 % margin)
    m = 0.08 * (sb[2] - sb[0]); view = pad(sb, m)
    for sfx, col in {'': SAGE, '-deep': DEEP, '-cream': CREAM, '-mono': 'currentColor'}.items():
        write(f'logo/mark-sprig{sfx}.svg', svg(view, [(sp, col)], 'Dr. Emily leaf sprig'))

    # --- divider motif: rule - sprig - rule
    dv = union(rules, sprig); view = pad(ubounds(rules, sprig), 0)
    for sfx, col in {'': SAGE, '-cream': SAGE_ON_DARK, '-mono': 'currentColor'}.items():
        write(f'motifs/divider{sfx}.svg', svg(view, [(dv, col)], 'Decorative divider'))
    # sprig positioned for the CSS divider (rules drawn by CSS): same crop height as divider.svg
    b = bounds(sprig); gapx = RULE_X[2] - b[2]
    meta['divider'] = dict(view=view, sprig_w=b[2] - b[0], sprig_h=b[3] - b[1], rule_t=RULE_T, rule_y_from_top=RULE_Y - b[1],
                           gap_left=b[0] - RULE_X[1], gap_right=gapx)

    # --- faithful sign lockup (frame + everything incl. URL) for comparison with the artwork
    write('logo/sign-office-door.svg', svg((0, 0, 1448, 1086),
          [(union(frame, wm, name, desc, url), DEEP), (union(rules, sprig), SAGE)],
          'Dr. Emily office door sign', bg=CREAM))

    # --- favicon (addition): cream sprig, no slits, on a deep-green rounded square
    spf = sprig_path(slits=False); fb = bounds(spf); S = 64.0; k = 0.74 * S / (fb[2] - fb[0])
    spf = transform(spf, (k, 0, 0, k, S / 2 - (fb[0] + fb[2]) / 2 * k, S / 2 - (fb[1] + fb[3]) / 2 * k))
    write('icons/favicon.svg',
          f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><title>Dr. Emily</title>'
          f'<rect width="64" height="64" rx="12" fill="{DEEP}"/><path fill="{CREAM}" d="{to_d(spf)}"/></svg>\n')
    # touch icon source: full-bleed square, sprig with slits
    sp2 = sprig_path(slit_gain=1.25); k = 0.66 * 180 / (sb[2] - sb[0])
    sp2 = transform(sp2, (k, 0, 0, k, 90 - (sb[0] + sb[2]) / 2 * k, 90 - (sb[1] + sb[3]) / 2 * k))
    write('icons/apple-touch-icon.svg',
          f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180" width="180" height="180"><rect width="180" height="180" fill="{DEEP}"/>'
          f'<path fill="{CREAM}" d="{to_d(sp2)}"/></svg>\n')

    # --- social share image 1200 x 630: framed lockup (frame motif + full logo + URL)
    content = ubounds(wm, rules, sprig, name, desc, url); k = 392.0 / (content[3] - content[1])
    tx = 600 - (content[0] + content[2]) / 2 * k; ty = 315 - (content[1] + content[3]) / 2 * k
    T = lambda p: transform(p, (k, 0, 0, k, tx, ty))
    inset, t = 30.0, 15.0
    fr = pathops.op(rect(inset, inset, 1200 - inset, 630 - inset), rect(inset + t, inset + t, 1200 - inset - t, 630 - inset - t),
                    pathops.PathOp.DIFFERENCE, fix_winding=True)
    write('icons/og-image.svg', svg((0, 0, 1200, 630), [(union(fr, T(wm), T(name), T(desc), T(url)), DEEP), (T(union(rules, sprig)), SAGE)],
          'Dr. Emily — Emily Wojniak-Heselton, PhD. Psychological Evaluations • Therapy. dremilypsych.com', bg=CREAM))

    json.dump(meta, open(os.path.join(HERE, 'logo-metrics.json'), 'w'), indent=1)

if __name__ == '__main__':
    main()
