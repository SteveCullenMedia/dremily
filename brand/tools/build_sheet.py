#!/usr/bin/env python3
"""Generate brand/index.html (the brand sheet) from tokens.json and contrast.json.
Run after build_tokens.py and build_logos.py:  python3 brand/tools/build_sheet.py"""
import json, os, html

BRAND = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = json.load(open(os.path.join(BRAND, 'tokens.json')))
C = json.load(open(os.path.join(BRAND, 'contrast.json')))['pairs']
col = {k: v['value'] for k, v in T['color'].items()}
ratio = {(p['text'], p['background']): p for p in C}

def tag(o): return f'<span class="tag tag--{o}">{o}</span>'

def swatch(k, big=False):
    v = T['color'][k]; dark = k.startswith(('green', 'ink', 'stone', 'clay-6')) or k in ('sage-500', 'sage-700')
    on = col['cream-100'] if dark else col['ink']
    return (f'<div class="swatch{" swatch--big" if big else ""}"><div class="swatch__chip" style="background:{v["value"]};color:{on}">'
            f'<span>{v["value"]}</span></div><div class="swatch__meta"><b>{k}</b> {tag(v["origin"])}<br><small>{html.escape(v["use"])}</small></div></div>')

def logo_tile(file, bg, label, h=150):
    cls = {'cream': 'tile--cream', 'green': 'tile--green', 'white': 'tile--white', 'sage': 'tile--sage'}[bg]
    return f'<figure class="tile {cls}"><img src="logo/{file}" alt="" style="height:{h}px"><figcaption>{label}<br><code>logo/{file}</code></figcaption></figure>'

# recommended pairings (shown as live samples) and the pairs to avoid
RECOMMENDED = [('ink', 'cream-100', 'Body text'), ('green-700', 'cream-100', 'Headings, links, wordmark'), ('stone-700', 'cream-100', 'Secondary text'),
               ('stone-600', 'cream-100', 'Captions'), ('sage-700', 'cream-100', 'Sage-toned text'), ('ink', 'cream-200', 'Body on alternate section'),
               ('green-700', 'cream-200', 'Headings on alternate section'), ('ink', 'cream-300', 'Body on cards'), ('green-700', 'cream-300', 'Headings on cards'),
               ('ink', 'sage-50', 'Body on tinted panel'), ('green-700', 'sage-100', 'Headings on tinted panel'), ('ink', 'sage-200', 'Body on sage-200'),
               ('ink', 'white', 'Form fields'), ('cream-100', 'green-700', 'Text on deep green'), ('sage-200', 'green-700', 'Muted text on deep green'),
               ('cream-100', 'green-800', 'Text on green-800'), ('cream-100', 'green-900', 'Footer text'), ('sage-300', 'green-900', 'Muted footer text'),
               ('cream-100', 'sage-700', 'Buttons / chips in sage'), ('clay-600', 'cream-100', 'Optional accent text'), ('green-900', 'clay-100', 'Text on accent tint')]
LARGE_ONLY = [('sage-500', 'cream-100', 'passes AA by 0.04 only: treat as large-text / graphic colour'), ('cream-100', 'sage-500', 'same pair reversed: large text and buttons >= 18.66 px bold only'),
              ('sage-300', 'green-700', 'sprig, rules, large text on deep green (4.45:1)'), ('sage-500', 'cream-200', 'graphics / large text only'),
              ('sage-500', 'cream-300', 'graphics / large text only'), ('sage-400', 'green-800', 'decorative / large text only')]

def sample(fg, bg, use):
    p = ratio[(fg, bg)]
    return (f'<tr><td><span class="pair" style="background:{col[bg]};color:{col[fg]}">Aa Evaluations</span></td><td><code>{fg}</code> on <code>{bg}</code></td>'
            f'<td class="num">{p["ratio"]:.2f}:1</td><td><span class="grade grade--{p["grade"]}">{p["grade"]}</span></td><td>{use}</td></tr>')

def fails():
    # text/background pairs a designer might plausibly try that fail AA for normal text
    bgs = ['cream-100', 'cream-200', 'cream-300', 'sage-50', 'sage-100', 'sage-200', 'sage-500', 'sage-700', 'green-600', 'green-700', 'green-800', 'green-900']
    rows = []
    for bg in bgs:
        bad = [p for p in C if p['background'] == bg and p['grade'] in ('fail', 'AA-large')]
        if not bad: continue
        chips = ' '.join(f'<span class="pair pair--sm" style="background:{col[bg]};color:{col[p["text"]]}" title="{p["grade"]}">{p["text"]} {p["ratio"]:.2f}{"" if p["grade"] == "fail" else "*"}</span>' for p in sorted(bad, key=lambda p: -p['ratio']))
        rows.append(f'<tr><td><code>{bg}</code></td><td>{chips}</td></tr>')
    return '\n'.join(rows)


ICON_OPTIONS = [('A', 'Leaf sprig', 'favicon', 'icon-a-sprig-on-cream', 'apple-touch-icon-180.png', 'The brand\'s own mark. Clear at 16 px, though at that size it reads as a generic leaf.'),
                ('B', 'E', 'icon-b-e-on-green', 'icon-b-e-on-cream', None, 'One wordmark capital. The only monogram that stays crisp at 16 px.'),
                ('C', 'DE', 'icon-c-de-on-green', 'icon-c-de-on-cream', None, 'Readable at 32 px; the hairlines start to fill in at 16 px.'),
                ('D', 'Dr. E', 'icon-d-dr-e-on-green', 'icon-d-dr-e-on-cream', None, 'Does not hold at 16 px: four characters leave about 5 px of letter height.'),
                ('E', 'E with sprig', 'icon-e-e-sprig-on-green', 'icon-e-e-sprig-on-cream', None, 'Works from 32 px up; at 16 px the sprig becomes a smudge beside the E.')]

def icon_rows():
    def sizes(base, touch):
        t = touch or base + '-180.png'
        return (f'<div class="isz"><img src="icons/{base}.svg" width="16" height="16" alt=""><img src="icons/{base}.svg" width="32" height="32" alt="">'
                f'<img src="icons/{t}" width="180" height="180" alt="" class="touch"></div>')
    def tab(base, dark):
        return (f'<div class="tabstrip{" tabstrip--dark" if dark else ""}"><div class="tab"><img src="icons/{base}.svg" width="16" height="16" alt=""><span>Dr. Emily</span><i>&times;</i></div>'
                f'<div class="tab tab--idle"><span class="dot"></span><span>New Tab</span></div></div>')
    rows = ''
    for letter, name, g, c, touch, note in ICON_OPTIONS:
        rows += (f'<div class="iopt"><div class="iopt__head"><span class="iopt__letter">{letter}</span><div><b>{name}</b><br><small>{note}</small><br>'
                 f'<code>icons/{g}.svg</code><br><code>icons/{c}.svg</code></div></div>'
                 f'<div class="iopt__col"><span class="brand-label">Cream on deep green</span>{sizes(g, touch)}{tab(g, False)}{tab(g, True)}</div>'
                 f'<div class="iopt__col"><span class="brand-label">Deep green on cream</span>{sizes(c, None)}{tab(c, False)}{tab(c, True)}</div></div>')
    return rows

def print_rows():
    out = ''
    for k, v in T['print']['colors'].items():
        c = v['cmyk_gracol']; f = v['cmyk_fogra39']
        pant = '<br>'.join(f'<b>{p["name"]}</b> <small>{p["note"]}</small>' for p in v['pantone_candidates']) or '<small>None. Use the paper, or the tint.</small>'
        out += (f'<tr><td><span class="pair" style="background:{v["hex"]};color:{"#FEFCF3" if k != "cream" else "#192217"};min-width:9em">{v["hex"]}</span></td><td><b>{v["label"]}</b></td>'
                f'<td class="num"><b>C{c[0]} M{c[1]} Y{c[2]} K{c[3]}</b><br><small>total ink {sum(c)}%</small></td>'
                f'<td class="num">C{f[0]} M{f[1]} Y{f[2]} K{f[3]}<br><small>total ink {sum(f)}%</small></td><td>{pant}</td><td><small>{v["note"]}</small></td></tr>')
    return out

# sample copy taken from the current site (reference/current-site/page-text.txt)

LOREM = ('I provide comprehensive evaluations in Dublin, Ohio, for children, teens, and adults with questions about ADHD, autism, dyslexia, or other learning differences. '
         'Each evaluation includes a feedback session and a written report with practical recommendations.')

page = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Dr. Emily brand sheet</title>
<meta name="claude:search" content="Brand sheet for the Dr. Emily psychology practice website. It shows the redrawn logo in every variant, the leaf sprig mark, the green, sage and cream colour palette with contrast pairings, the Playfair Display and Jost typefaces, and a side-by-side comparison of the rebuilt logo with the original office sign. A style guide or brand guidelines page to scroll and review.">
<link rel="icon" href="icons/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="motifs/motifs.css">
<style>
*, *::before, *::after {{ box-sizing: border-box; }}
html {{ font-size: 16px; }}
body {{ margin: 0; background: var(--color-bg); color: var(--color-text); font-family: var(--font-body); font-size: var(--text-base); line-height: var(--body-line-height); -webkit-font-smoothing: antialiased; }}
.wrap {{ max-width: 1240px; margin: 0 auto; padding: 0 32px; }}
header.hero {{ padding: 56px 0 8px; }}
.hero .brand-frame {{ display: grid; place-items: center; padding: 28px 24px; }}
.hero img {{ width: min(100%, 720px); height: auto; display: block; }}
.intro {{ max-width: 68ch; margin: 40px 0 0; }}
h1, h2, h3 {{ font-family: var(--font-display); font-weight: var(--heading-weight); letter-spacing: var(--heading-tracking); color: var(--color-heading); line-height: var(--heading-line-height); font-variant-numeric: lining-nums; margin: 0; }}
h1 {{ font-size: var(--text-3xl); }}
h2 {{ font-size: var(--text-2xl); margin-top: 8px; }}
h3 {{ font-size: var(--text-lg); margin: 40px 0 16px; }}
section {{ padding: 56px 0 24px; }}
section > .wrap > p.lede {{ max-width: 72ch; color: var(--color-text-muted); margin: 12px 0 28px; }}
.eyebrow {{ color: var(--color-sage-700); display: block; }}
code {{ font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.78em; letter-spacing: 0; color: var(--color-stone-700); }}
small {{ font-size: var(--text-sm); color: var(--color-text-muted); line-height: 1.4; display: inline-block; }}
.tag {{ font-family: var(--font-sans); font-size: 0.6875rem; font-weight: 500; letter-spacing: 0.12em; text-transform: uppercase; padding: 2px 7px 1px; border: 1px solid currentColor; vertical-align: 0.1em; white-space: nowrap; }}
.tag--brand {{ color: var(--color-green-700); background: var(--color-sage-100); border-color: var(--color-sage-300); }}
.tag--addition {{ color: var(--color-stone-600); }}
.tag--optional {{ color: var(--color-clay-600); border-style: dashed; }}
.motif--green .tag, .brand-frame--inverse .tag {{ color: var(--color-sage-200); background: transparent; border-color: currentColor; }}
.grid {{ display: grid; gap: 20px; }}
.g2 {{ grid-template-columns: repeat(2, 1fr); }} .g3 {{ grid-template-columns: repeat(3, 1fr); }} .g4 {{ grid-template-columns: repeat(4, 1fr); }}
.tile {{ margin: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; border: 1px solid var(--color-border); min-height: 230px; padding: 14px 14px 12px; text-align: center; }}
.tile img {{ max-width: 100%; width: auto; object-fit: contain; flex: none; margin: auto 0; }}
.tile figcaption {{ font-size: var(--text-xs); line-height: 1.45; color: var(--color-text-muted); margin-top: 8px; }}
.tile--cream {{ background: var(--color-cream-100); }} .tile--white {{ background: #fff; }} .tile--sage {{ background: var(--color-sage-100); }}
.tile--green {{ background: var(--color-green-700); border-color: var(--color-green-700); }} .tile--green figcaption, .tile--green code {{ color: var(--color-sage-200); }}
.clear img {{ outline: 1px dashed var(--color-sage-500); background: repeating-linear-gradient(45deg, transparent 0 7px, rgba(98,123,90,.08) 7px 8px); }}
.swatches {{ display: grid; gap: 16px; grid-template-columns: repeat(4, 1fr); }}
.swatches--3 {{ grid-template-columns: repeat(3, 1fr); }}
.swatch {{ border: 1px solid var(--color-border); background: var(--color-cream-100); }}
.swatch__chip {{ height: 76px; display: flex; align-items: flex-end; padding: 8px 12px; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 0.8125rem; }}
.swatch--big .swatch__chip {{ height: 170px; font-size: 1rem; }}
.swatch__meta {{ padding: 10px 12px 12px; font-size: var(--text-sm); line-height: 1.4; border-top: 1px solid var(--color-border); }}
.swatch__meta small {{ font-size: var(--text-xs); margin-top: 4px; }}
table {{ border-collapse: collapse; width: 100%; font-size: var(--text-sm); }}
th {{ text-align: left; font-family: var(--font-sans); font-weight: 500; font-size: var(--text-xs); letter-spacing: 0.14em; text-transform: uppercase; color: var(--color-stone-600); padding: 8px 12px 8px 0; border-bottom: var(--rule) solid var(--color-green-700); }}
td {{ padding: 8px 12px 8px 0; border-bottom: 1px solid var(--color-border); vertical-align: middle; }}
td.num {{ font-variant-numeric: tabular-nums; white-space: nowrap; }}
.pair {{ display: inline-block; padding: 6px 14px; font-size: 1.0625rem; border: 1px solid rgba(0,0,0,.08); white-space: nowrap; }}
.pair--sm {{ font-size: 0.8125rem; padding: 3px 8px; margin: 2px 2px 2px 0; }}
.grade {{ font-size: 0.75rem; font-weight: 500; letter-spacing: 0.08em; padding: 2px 8px; border: 1px solid; white-space: nowrap; }}
.grade--AAA, .grade--AA {{ color: var(--color-green-700); background: var(--color-sage-100); border-color: var(--color-sage-300); }}
.grade--AA-large {{ color: var(--color-clay-600); border-style: dashed; }}
.spec {{ display: grid; grid-template-columns: 250px 1fr; gap: 12px 32px; align-items: baseline; padding: 22px 0; border-bottom: 1px solid var(--color-border); }}
.spec__meta {{ font-size: var(--text-sm); line-height: 1.45; color: var(--color-text-muted); }}
.spec__meta b {{ color: var(--color-ink); font-weight: 500; }}
.spec__sample {{ color: var(--color-green-700); min-width: 0; }}
.body-cols {{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; color: var(--color-ink); }}
.body-cols p {{ margin: 6px 0 0; }}
.motif {{ border: 1px solid var(--color-border); padding: 28px; }}
.motif--green {{ background: var(--color-green-700); color: var(--color-cream-100); border-color: var(--color-green-700); }}
.motif h4 {{ margin: 0 0 14px; font: 500 var(--text-xs)/1.3 var(--font-sans); letter-spacing: .16em; text-transform: uppercase; color: var(--color-stone-600); }}
.motif--green h4 {{ color: var(--color-sage-200); }}
.cmp img {{ width: 100%; height: auto; display: block; border: 1px solid var(--color-border); background: #fff; }}
.cmp figure {{ margin: 0 0 24px; }}
.cmp figcaption {{ font-size: var(--text-sm); color: var(--color-text-muted); margin-top: 8px; max-width: 90ch; line-height: 1.45; }}
.legend i {{ display: inline-block; width: 0.8em; height: 0.8em; vertical-align: -0.05em; margin: 0 0.3em 0 0.8em; }}
.iopt {{ display: grid; grid-template-columns: 270px 1fr 1fr; gap: 24px; padding: 22px 0; border-bottom: 1px solid var(--color-border); align-items: start; }}
.iopt__head {{ display: flex; gap: 14px; font-size: var(--text-sm); line-height: 1.45; }}
.iopt__head code {{ font-size: 0.7rem; }}
.iopt__letter {{ flex: none; width: 44px; height: 44px; display: grid; place-items: center; background: var(--color-green-700); color: var(--color-cream-100); font: var(--heading-weight) 26px/1 var(--font-display); }}
.iopt__col .brand-label {{ color: var(--color-stone-600); display: block; margin-bottom: 10px; }}
.isz {{ display: flex; align-items: flex-end; gap: 22px; padding: 14px 16px; background: #fff; border: 1px solid var(--color-border); margin-bottom: 10px; }}
.isz .touch {{ width: 90px; height: 90px; border-radius: 20px; margin-left: auto; }}
.tabstrip {{ display: flex; align-items: flex-end; height: 42px; padding: 8px 8px 0; background: #dee1e6; font: 12px/1 system-ui, -apple-system, "Segoe UI", sans-serif; letter-spacing: 0; color: #1f1f1f; }}
.tabstrip + .tabstrip {{ margin-top: 6px; }}
.tab {{ display: flex; align-items: center; gap: 8px; height: 34px; width: 190px; padding: 0 10px; background: #fff; border-radius: 8px 8px 0 0; }}
.tab span {{ flex: 1; white-space: nowrap; overflow: hidden; }} .tab i {{ font-style: normal; opacity: .55; font-size: 15px; }}
.tab--idle {{ background: transparent; opacity: .7; }} .tab .dot {{ flex: none; width: 16px; height: 16px; border-radius: 50%; background: currentColor; opacity: .25; }}
.tabstrip--dark {{ background: #202124; color: #e8eaed; }} .tabstrip--dark .tab {{ background: #35363a; }} .tabstrip--dark .tab--idle {{ background: transparent; }}
.rec {{ border-left: 6px solid var(--color-green-700); background: var(--color-sage-100); padding: 14px 18px; margin: 24px 0 0; max-width: 80ch; }}
footer {{ margin-top: 56px; background: var(--color-green-900); color: var(--color-sage-200); padding: 40px 0; font-size: var(--text-sm); }}
footer .brand-sprig {{ color: var(--color-sage-300); --divider-sprig-width: 2.4rem; vertical-align: middle; margin-right: 14px; }}
@media (max-width: 900px) {{ .g2, .g3, .g4, .swatches, .swatches--3, .body-cols {{ grid-template-columns: 1fr 1fr; }} .spec, .iopt {{ grid-template-columns: 1fr; }} }}
@media (max-width: 560px) {{ .g2, .g3, .g4, .swatches, .swatches--3, .body-cols {{ grid-template-columns: 1fr; }} .wrap {{ padding: 0 16px; }} table {{ display: block; overflow-x: auto; }} }}
</style>
</head>
<body>

<header class="hero"><div class="wrap">
  <div class="brand-frame"><img src="logo/logo-full.svg" alt="Dr. Emily. Emily Wojniak-Heselton, PhD. Psychological Evaluations, Therapy"></div>
  <div class="intro">
    <span class="brand-label eyebrow">Brand sheet &middot; web system v1</span>
    <h1>One consistent, web-ready version of the signage</h1>
    <p>Everything here is rebuilt from the five supplied sign images, with the office-door sign as the reference. Items marked {tag('brand')} come straight from that artwork.
       Items marked {tag('addition')} extend it for the website, and {tag('optional')} items need the client's yes before use.</p>
  </div>
</div></header>

<section id="logo"><div class="wrap">
  <span class="brand-label eyebrow">01 &middot; Logo</span>
  <h2>Logo variants</h2>
  <p class="lede">All logos are outlined SVG, so they render identically with or without the web fonts. Each file includes its own clear space: half the wordmark's cap height on every side.</p>

  <h3>Full logo {tag('brand')}</h3>
  <div class="grid g2">
    {logo_tile('logo-full.svg', 'cream', 'Primary, on cream', 190)}
    {logo_tile('logo-full-cream.svg', 'green', 'Reversed, on deep green', 190)}
  </div>

  <h3>Wordmark {tag('brand')} <small>&nbsp;as in the current site header</small></h3>
  <div class="grid g2">
    {logo_tile('logo-wordmark.svg', 'cream', 'Primary, on cream', 170)}
    {logo_tile('logo-wordmark-cream.svg', 'green', 'Reversed, on deep green', 170)}
  </div>

  <h3>Horizontal {tag('addition')} <small>&nbsp;new one-line arrangement for compact headers; same letters and sprig</small></h3>
  <div class="grid g2">
    {logo_tile('logo-horizontal.svg', 'cream', 'Primary, on cream', 110)}
    {logo_tile('logo-horizontal-cream.svg', 'green', 'Reversed, on deep green', 110)}
  </div>

  <h3>Single-colour versions</h3>
  <div class="grid g4">
    {logo_tile('logo-full-mono-green.svg', 'cream', 'Mono green', 120)}
    {logo_tile('logo-full-mono-cream.svg', 'green', 'Mono cream', 120)}
    {logo_tile('logo-wordmark-mono-green.svg', 'sage', 'Mono green on sage-100', 100)}
    {logo_tile('logo-horizontal-mono-cream.svg', 'green', 'Mono cream', 64)}
  </div>
  <p><small>Each logo also has a <code>-mono.svg</code> file that uses <code>currentColor</code>, for inlining into HTML.</small></p>

  <h3>Sprig mark, icons and share image</h3>
  <div class="grid g4">
    {logo_tile('mark-sprig.svg', 'cream', 'Sprig, sage', 110)}
    {logo_tile('mark-sprig-deep.svg', 'cream', 'Sprig, deep green', 110)}
    {logo_tile('mark-sprig-cream.svg', 'green', 'Sprig, cream', 110)}
    <figure class="tile tile--cream"><div style="display:flex;gap:18px;align-items:flex-end;margin:auto 0"><img src="icons/favicon-32.png" alt="" width="32" height="32"><img src="icons/favicon.svg" alt="" width="64" height="64"><img src="icons/apple-touch-icon-180.png" alt="" width="90" height="90" style="border-radius:20px"></div>
      <figcaption>Favicon 32 px, SVG, touch icon 180 px {tag('addition')}<br><code>icons/</code></figcaption></figure>
  </div>
  <div class="grid g2" style="margin-top:20px">
    <figure class="tile tile--cream clear">{'<img src="logo/logo-wordmark.svg" alt="" style="height:190px">'}<figcaption>Clear space: the hatched margin is part of the file. Keep other elements outside it.</figcaption></figure>
    <figure class="tile tile--white"><img src="icons/og-image-1200x630.png" alt="" style="height:200px;border:1px solid var(--color-border)"><figcaption>Social share image, 1200 &times; 630<br><code>icons/og-image-1200x630.png</code></figcaption></figure>
  </div>
</div></section>

<section id="icons"><div class="wrap">
  <span class="brand-label eyebrow">02 &middot; Icon</span>
  <h2>Browser-tab icon options</h2>
  <p class="lede">The current sprig icon beside four monograms, each shown at 16, 32 and 180 px and in a mock browser tab on a light and a dark window. Letters are outlined Playfair Display at the wordmark's weight. Please answer with a letter, and say which colourway.</p>
  {icon_rows()}
  <p class="rec"><b>Recommendation: B, cream on deep green.</b> A single wordmark capital is the only monogram that stays sharp at 16 px, and it reads as &ldquo;Emily&rdquo; where the sprig alone reads as a generic leaf. A is the fallback if the client prefers the mark.</p>
</div></section>

<section id="colour"><div class="wrap">
  <span class="brand-label eyebrow">03 &middot; Colour</span>
  <h2>Palette</h2>
  <p class="lede">Three brand colours, each settled to one value from sampling across all five signs. The signs themselves vary (deep green from #344A2D to #3E5137), so these are the medians of the office-door and suite signs.</p>
  <div class="swatches swatches--3">{swatch('green-700', True)}{swatch('sage-500', True)}{swatch('cream-100', True)}</div>

  <h3>Deep green scale</h3><div class="swatches">{''.join(swatch(k) for k in ['green-900', 'green-800', 'green-700', 'green-600'])}</div>
  <h3>Sage scale</h3><div class="swatches">{''.join(swatch(k) for k in ['sage-700', 'sage-500', 'sage-400', 'sage-300', 'sage-200', 'sage-100', 'sage-50'])}</div>
  <h3>Cream scale</h3><div class="swatches">{''.join(swatch(k) for k in ['cream-100', 'cream-200', 'cream-300', 'cream-400'])}</div>
  <h3>Text and neutrals</h3><div class="swatches">{''.join(swatch(k) for k in ['ink', 'stone-700', 'stone-600', 'white'])}</div>
  <h3>Optional warm accent</h3><div class="swatches">{''.join(swatch(k) for k in ['clay-600', 'clay-100'])}</div>


  <h3>Print equivalents (approximate)</h3>
  <p class="lede" style="margin-top:0">The web values above are the brand colours. These are starting points for print, converted from them; no original print values exist. <b>A printer's proof on the actual stock is the final check.</b></p>
  <table><thead><tr><th>Web value</th><th>Colour</th><th>CMYK, coated (US)</th><th>CMYK, coated (Europe)</th><th>Pantone Coated candidates</th><th>Notes</th></tr></thead><tbody>
  {print_rows()}
  </tbody></table>
  <p><small>{html.escape(T['print']['method'])}</small></p>
  <p><small>{html.escape(T['print']['pantone_caveat'])}</small></p>

  <h3>Recommended text pairings <small>&nbsp;WCAG 2.2, all pass AA (4.5:1) for normal text</small></h3>
  <table><thead><tr><th>Sample</th><th>Pair</th><th>Contrast</th><th>Grade</th><th>Use</th></tr></thead><tbody>
  {''.join(sample(*r) for r in RECOMMENDED)}
  </tbody></table>

  <h3>Large text and graphics only <small>&nbsp;3:1 to 4.5:1, or too close to the line</small></h3>
  <table><thead><tr><th>Sample</th><th>Pair</th><th>Contrast</th><th>Grade</th><th>Limit</th></tr></thead><tbody>
  {''.join(sample(*r) for r in LARGE_ONLY)}
  </tbody></table>

  <h3>Pairings to avoid for text <small>&nbsp;below 4.5:1. Those marked * reach 3:1 (large text only)</small></h3>
  <table><thead><tr><th>Background</th><th>Text colours that fail AA on it</th></tr></thead><tbody>
  {fails()}
  </tbody></table>
  <p><small>Every pair is listed with its ratio in <code>contrast.json</code>.</small></p>
</div></section>

<section id="type"><div class="wrap">
  <span class="brand-label eyebrow">04 &middot; Typography</span>
  <h2>Typefaces</h2>
  <p class="lede">The signs carry no font data, so each face was matched by rendering candidates over the artwork. Two open-licence families cover everything: Playfair Display and Jost.</p>

  <div class="spec"><div class="spec__meta"><b>Wordmark capitals</b> {tag('brand')}<br>Playfair Display, weight 545, tracking +0.013em, capitals<br><code>.brand-wordmark</code></div>
    <div class="spec__sample brand-wordmark" style="font-size:88px">Dr. Emily</div></div>
  <div class="spec"><div class="spec__meta"><b>Name line</b> {tag('brand')}<br>Playfair Display, weight 520, tracking &minus;0.046em<br><code>.brand-name</code></div>
    <div class="spec__sample brand-name" style="font-size:52px">Emily Wojniak-Heselton, PhD</div></div>
  <div class="spec"><div class="spec__meta"><b>Descriptor</b> {tag('brand')}<br>Jost, weight 385, tracking +0.114em, single-storey a (<code>ss01</code>)<br><code>.brand-descriptor</code> + <code>.brand-sep</code></div>
    <div class="spec__sample brand-descriptor" style="font-size:30px">Psychological Evaluations <span class="brand-sep" aria-hidden="true"></span> Therapy</div></div>
  <div class="spec"><div class="spec__meta"><b>Web address</b> {tag('brand')}<br>Jost, weight 385, tracking +0.108em</div>
    <div class="spec__sample brand-descriptor" style="font-size:27px;letter-spacing:var(--url-tracking)">dremilypsych.com</div></div>
  <div class="spec"><div class="spec__meta"><b>Headings</b> {tag('addition')}<br>Playfair Display, weight 520, tracking &minus;0.02em, lining figures<br>60 / 38 / 30 / 24 px</div>
    <div class="spec__sample"><div style="font:var(--heading-weight) 60px/1.1 var(--font-display);letter-spacing:-0.02em">ADHD, Autism &amp; Dyslexia Evaluations</div>
      <div style="font:var(--heading-weight) 38px/1.2 var(--font-display);letter-spacing:-0.02em;margin-top:10px">Therapy for teens and adults</div>
      <div style="font:var(--heading-weight) 30px/1.25 var(--font-display);letter-spacing:-0.02em;margin-top:8px;font-variant-numeric:lining-nums">6055 Tain Drive, Suites 205&ndash;206</div>
      <div style="font:italic 400 24px/1.3 var(--font-display);margin-top:8px;color:var(--color-sage-700)">Italic, for quiet emphasis</div></div></div>
  <div class="spec"><div class="spec__meta"><b>Label</b> {tag('addition')}<br>Jost, weight 500, capitals, tracking +0.16em, 13 px<br><code>.brand-label</code></div>
    <div class="spec__sample brand-label">Home &nbsp;&nbsp;&nbsp; About &nbsp;&nbsp;&nbsp; Services &nbsp;&nbsp;&nbsp; Location &nbsp;&nbsp;&nbsp; Client portal</div></div>
  <div class="spec" style="border:0"><div class="spec__meta"><b>Body text</b> {tag('addition')}<br>The signs have no body copy. Proposed: Jost, weight 400, line height 1.6, with its default two-storey a.<br>Recommended size 18 px; 17 px minimum; 16 px only for captions.</div>
    <div class="body-cols">
      <div><span class="brand-label" style="color:var(--color-stone-600)">18 px &middot; recommended</span><p style="font-size:18px">{LOREM}</p></div>
      <div><span class="brand-label" style="color:var(--color-stone-600)">17 px &middot; minimum</span><p style="font-size:17px">{LOREM}</p></div>
      <div><span class="brand-label" style="color:var(--color-stone-600)">16 px &middot; captions only</span><p style="font-size:16px">{LOREM}</p></div>
    </div></div>
</div></section>

<section id="motifs"><div class="wrap">
  <span class="brand-label eyebrow">05 &middot; Motifs</span>
  <h2>Graphic devices</h2>
  <p class="lede">Four devices recur on every sign. They are provided as SVG and as CSS classes in <code>motifs/motifs.css</code>.</p>
  <div class="grid g2">
    <div class="motif"><h4>Rule &ndash; sprig &ndash; rule divider {tag('brand')} &middot; SVG</h4><img src="motifs/divider.svg" alt="" style="width:100%;display:block"><p><small><code>motifs/divider.svg</code>: exact sign proportions. Sprig 14.7% of the width; rule 3.7% of the sprig width.</small></p></div>
    <div class="motif motif--green"><h4>Divider on deep green &middot; SVG</h4><img src="motifs/divider-cream.svg" alt="" style="width:100%;display:block"><p><small style="color:var(--color-sage-200)"><code style="color:inherit">motifs/divider-cream.svg</code>: sage-300 on deep green.</small></p></div>
    <div class="motif"><h4>Divider &middot; CSS, any width</h4><div class="brand-divider" role="separator"><span class="brand-sprig"></span></div><div class="brand-divider" role="separator" style="--divider-sprig-width:2rem;--divider-rule:1px;max-width:60%;margin-inline:auto"><span class="brand-sprig"></span></div><p><small><code>.brand-divider</code> with <code>.brand-sprig</code>. Width, sprig size and rule weight are CSS variables.</small></p></div>
    <div class="motif motif--green"><h4>Divider &middot; CSS, inverse</h4><div class="brand-divider brand-divider--inverse" role="separator"><span class="brand-sprig"></span></div><p><small style="color:var(--color-sage-200)"><code style="color:inherit">.brand-divider--inverse</code></small></p></div>
    <div class="motif" style="padding:0;border:0"><div class="brand-frame" style="--frame-width:14px;text-align:center;height:100%"><h4>Thick frame {tag('brand')}</h4><div class="brand-name" style="font-size:34px;color:var(--color-green-700)">Suite 205</div><div class="brand-divider brand-divider--sign" role="separator" style="margin-block:14px"><span class="brand-sprig"></span></div><div class="brand-descriptor" style="color:var(--color-green-700)">dremilypsych.com</div><p><small><code>.brand-frame</code>: square corners, stroke 1.77% of the framed width on the signs.</small></p></div></div>
    <div class="motif" style="padding:0;border:0"><div class="brand-frame brand-frame--inverse" style="--frame-width:3px;outline:14px solid var(--color-green-700);outline-offset:0;margin:14px;text-align:center"><h4 style="color:var(--color-sage-200)">Frame, inverse and thin {tag('addition')}</h4><div class="brand-name" style="font-size:34px">Request appointment</div><div class="brand-divider brand-divider--inverse" role="separator" style="margin-block:14px;--divider-sprig-width:2.4rem;--divider-rule:1px"><span class="brand-sprig"></span></div><div class="brand-label">614.285.7511</div></div></div>
    <div class="motif"><h4>Wide-tracked descriptor and bullet separator {tag('brand')}</h4><div class="brand-descriptor" style="font-size:22px;color:var(--color-green-700)">Psychological Evaluations <span class="brand-sep"></span> Therapy <span class="brand-sep"></span> Consultation</div><p><small><code>.brand-descriptor</code> sets mixed-case Jost at +0.114em. <code>.brand-sep</code> draws the sign's round dot (0.23em), because Jost's own bullet character is much smaller.</small></p></div>
    <div class="motif"><h4>Wide-tracked capitals {tag('addition')}</h4><div class="brand-label" style="color:var(--color-green-700);font-size:15px">Request appointment <span class="brand-sep"></span> Client portal</div><p><small><code>.brand-label</code>: the same sans in capitals at +0.16em, for navigation, eyebrows and buttons. The signs use mixed case only; this is an extension.</small></p></div>
  </div>
</div></section>

<section id="compare" class="cmp"><div class="wrap">
  <span class="brand-label eyebrow">06 &middot; Fidelity</span>
  <h2>Supplied artwork vs. rebuilt</h2>
  <p class="lede">The rebuilt sign (<code>logo/sign-office-door.svg</code>) rendered at the artwork's pixel size and compared with <code>reference/brand/office-door-sign.png</code>.</p>
  <figure><img src="compare/side-by-side-office-door.png" alt="Supplied office door sign beside the rebuilt vector version"><figcaption>Left: supplied raster artwork. Right: rebuilt vector.</figcaption></figure>
  <figure><img src="compare/overlay-wordmark.png" alt="Overlay of the wordmark"><figcaption class="legend">Wordmark overlay. <i style="background:#262626"></i>both <i style="background:#ff3333"></i>artwork only <i style="background:#1a99ff"></i>rebuilt only.
    Remaining differences: the artwork's Y has wider arms and its stem sits slightly left; the R leg ends in a fuller curl; hairlines in the artwork are about 0.7 px thicker.</figcaption></figure>
  <div class="grid g2">
    <figure><img src="compare/overlay-sprig-rules.png" alt="Overlay of sprig and rules"><figcaption>Sprig and rules overlay: 93% overlap. The sprig is redrawn as smooth curves fitted to the artwork.</figcaption></figure>
    <figure><img src="compare/pair-name.png" alt="Name line pair"><figcaption>Name line. Top: artwork. Bottom: rebuilt. Same letterforms. The artwork's letter spacing is uneven (the gap after &ldquo;Emily&rdquo; is wider), which the rebuild evens out. The hyphen is drawn to the artwork's shorter, heavier size.</figcaption></figure>
  </div>
  <figure><img src="compare/pair-descriptor-url.png" alt="Descriptor and web address pair"><figcaption>Descriptor and web address. Top: artwork. Bottom: rebuilt in Jost. Known difference: the artwork's capitals are as tall as its l and h; in Jost, capitals are shorter than ascenders.
    In the outlined logo the P, E and T are enlarged 8% to compensate; live web text keeps Jost's natural proportions. The artwork's t has a slight foot that Jost's does not.</figcaption></figure>
  <h3>Typeface candidates tested</h3>
  <div class="grid g2">
    <figure><img src="compare/fonts-wordmark-candidates.png" alt="Serif candidates overlaid on the wordmark"><figcaption>Wordmark: artwork (top row), then each candidate overlaid on it (left) and alone (right). Playfair Display is the only one matching the R, the M and the E together. Scores: <code>compare/font-scores.md</code>.</figcaption></figure>
    <figure><img src="compare/fonts-sans-candidates.png" alt="Sans candidates beside the descriptor"><figcaption>Descriptor: artwork (top), then candidates at the same cap height and width. First row is Jost with its single-storey a. Outfit is the runner-up.</figcaption></figure>
  </div>
  <figure><img src="compare/fonts-name-line-candidates.png" alt="Serif candidates beside the name line"><figcaption>Name line: artwork (top), then candidates. First row is Playfair Display at weight 520.</figcaption></figure>
</div></section>

<footer><div class="wrap"><span class="brand-sprig"></span>Dr. Emily brand system &middot; built from <code style="color:inherit">reference/brand/</code> &middot; see <code style="color:inherit">brand/README.md</code> for what was matched, what was added and the open questions.</div></footer>
</body>
</html>
'''
open(os.path.join(BRAND, 'index.html'), 'w').write(page)
print('wrote index.html', len(page))
