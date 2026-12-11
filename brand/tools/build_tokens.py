#!/usr/bin/env python3
"""Single source of truth for the Dr. Emily design tokens.
Writes brand/tokens.json, brand/tokens.css and brand/contrast.json (WCAG 2.2 contrast for every text/background pair).
Run: python3 brand/tools/build_tokens.py
"""
import json, os

BRAND = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# origin: "brand" = sampled from the supplied artwork; "addition" = proposed extension; "optional" = propose, client to confirm
COLORS = {
    # --- deep green
    'green-900': ('#1B2C15', 'addition', 'Darkest shade: footer / overlay backgrounds'),
    'green-800': ('#24391D', 'addition', 'Hover / pressed state of deep green'),
    'green-700': ('#384E31', 'brand', 'DEEP GREEN - wordmark, text, frame (artwork median #384D30-#384E31)'),
    'green-600': ('#4C6244', 'addition', 'Lighter shade: secondary headings, icons'),
    # --- sage
    'sage-700': ('#4B6343', 'addition', 'Sage shade that passes AA for body-size text on cream'),
    'sage-500': ('#627B5A', 'brand', 'SAGE - leaf sprig and rules (artwork: rule #5E7656, sprig #697F5F)'),
    'sage-400': ('#829B7A', 'addition', 'Decorative only'),
    'sage-300': ('#A7BBA1', 'addition', 'Sprig and rules on deep green; borders'),
    'sage-200': ('#C8D6C4', 'addition', 'Borders, soft fills'),
    'sage-100': ('#DFE8DC', 'addition', 'Tinted panels'),
    'sage-50': ('#ECF2EB', 'addition', 'Lightest tinted background'),
    # --- cream
    'cream-100': ('#FEFCF3', 'brand', 'CREAM - page background (artwork median #FEFCF3)'),
    'cream-200': ('#F6F4E8', 'addition', 'Alternate section background'),
    'cream-300': ('#EDEADB', 'addition', 'Cards / inset panels'),
    'cream-400': ('#DFDBC9', 'addition', 'Hairline borders on cream'),
    # --- text + neutrals
    'ink': ('#192217', 'addition', 'Near-black body text (green-tinted)'),
    'stone-700': ('#46493D', 'addition', 'Secondary text'),
    'stone-600': ('#595D50', 'addition', 'Tertiary text, captions'),
    'white': ('#FFFFFF', 'addition', 'Form fields only; cream is the page colour'),
    # --- optional accent
    'clay-600': ('#9A5328', 'optional', 'OPTIONAL warm accent (terracotta): links-on-hover, one highlight per page at most'),
    'clay-100': ('#F3D8C4', 'optional', 'OPTIONAL accent tint'),
}

TEXT = ['ink', 'green-900', 'green-800', 'green-700', 'green-600', 'sage-700', 'sage-500', 'sage-400', 'stone-700', 'stone-600', 'clay-600',
        'cream-100', 'white', 'sage-50', 'sage-100', 'sage-200', 'sage-300', 'clay-100']
BACKGROUNDS = ['cream-100', 'cream-200', 'cream-300', 'white', 'sage-50', 'sage-100', 'sage-200', 'clay-100',
               'sage-500', 'sage-700', 'green-600', 'green-700', 'green-800', 'green-900']

FONTS = {
    'display': '"Playfair Display", "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif',
    'sans': 'Jost, "Century Gothic", "Avenir Next", Avenir, Futura, "Segoe UI", system-ui, sans-serif',
}
FONTS['body'] = FONTS['sans']

TYPE_STYLES = {   # measured from the office-door sign unless marked addition
    'wordmark': dict(family='display', weight=545, tracking='0.013em', transform='uppercase', features='"lnum"', origin='brand',
                     note='DR. EMILY. Prefer the SVG logo; live text only for one-off headings.'),
    'name': dict(family='display', weight=520, tracking='-0.046em', origin='brand', note='Name line "Emily Wojniak-Heselton, PhD". Tight tracking: use at 24 px and above.'),
    'descriptor': dict(family='sans', weight=385, tracking='0.114em', features='"ss01"', origin='brand',
                       note='"Psychological Evaluations • Therapy". ss01 = single-storey a, as in the artwork.'),
    'url': dict(family='sans', weight=385, tracking='0.108em', features='"ss01"', origin='brand', note='dremilypsych.com'),
    'heading': dict(family='display', weight=520, tracking='-0.02em', features='"lnum"', origin='addition', note='Page headings. Lining figures (the suite signs use them).'),
    'label': dict(family='sans', weight=500, tracking='0.16em', transform='uppercase', size='0.8125rem', origin='addition', note='Eyebrows / nav / buttons: wide-tracked capitals.'),
    'body': dict(family='body', weight=400, tracking='0', size='1.125rem', line_height=1.6, origin='addition', note='Body copy in Jost at 18 px (17 px minimum). Default double-storey a for reading.'),
}

SCALE = {'xs': '0.8125rem', 'sm': '0.9375rem', 'base': '1.125rem', 'md': '1.25rem', 'lg': '1.5rem', 'xl': '1.875rem', '2xl': '2.375rem',
         '3xl': '3rem', '4xl': '3.75rem', '5xl': '4.75rem'}
SPACE = {'1': '0.25rem', '2': '0.5rem', '3': '0.75rem', '4': '1rem', '5': '1.5rem', '6': '2rem', '7': '3rem', '8': '4rem', '9': '6rem', '10': '8rem'}
RADII = {'none': '0', 'sm': '2px', 'md': '4px', 'pill': '999px'}
RULES = {'hairline': '1px', 'rule': '2px', 'rule-bold': '3px'}
FRAME = {'width': 'clamp(6px, 1.75vw, 24px)', 'inset': 'clamp(8px, 2.2vw, 32px)', 'width-ratio': 0.0177, 'inset-ratio': 0.022,
         'note': 'Thick rectangular frame: stroke = 1.77 % of the framed width, set in 2.2 % from the edge (office-door sign: 24.5 px on 1384 px).'}
DIVIDER = {'sprig-width-ratio': 0.147, 'gap-ratio': 0.03, 'rule-to-sprig-width': 0.0373,
           'note': 'rule - sprig - rule. On the sign: total 1096, sprig 161 wide, gaps 33, rule 6 thick (all door-sign px).'}

PRINT = {
    'status': 'approximate - check a printer\'s proof on the actual stock',
    'method': 'CMYK: ICC conversion from the sRGB web values with LittleCMS (relative colorimetric intent, black point compensation), rounded to whole percentages. '
              'US column: GRACoL2006_Coated1v2.icc (IDEAlliance GRACoL 2006, coated #1 sheet, the usual US sheetfed target). '
              'Europe column: Coated_Fogra39L_VIGC_300.icc (FOGRA39L coated, 300 % ink limit), which uses more black and less colour ink for the same result. '
              'Soft-proofing the rounded builds back through the same profile lands within about dE 4 of the deep green and dE 2 of the sage; the deep green is at the edge of what coated CMYK can hold.',
    'pantone_caveat': 'Pantone names are candidates to check against a physical Pantone Formula Guide (Coated), not matches. No licensed Pantone library was used: '
                      'they were chosen by comparing the web values with published on-screen approximations of each ink, and none is closer than about dE 4. '
                      'The sage has no close single-ink match.',
    'colors': {
        'deep-green': dict(label='Deep green', hex='#384E31', cmyk_gracol=[78, 52, 91, 37], cmyk_fogra39=[57, 19, 68, 68],
                           pantone_candidates=[dict(name='PANTONE 7735 C', note='nearest; slightly lighter and greener'),
                                               dict(name='PANTONE 350 C', note='same depth, more saturated'),
                                               dict(name='PANTONE 5743 C', note='same depth, more olive')],
                           note='Total ink 258 % (US build), inside the usual 300 % limit for coated stock. For small text or fine rules a single Pantone ink will print sharper than a four-colour build.'),
        'sage': dict(label='Sage', hex='#627B5A', cmyk_gracol=[64, 37, 71, 14], cmyk_fogra39=[50, 16, 58, 43],
                     pantone_candidates=[dict(name='PANTONE 5615 C', note='nearest; noticeably greyer'),
                                         dict(name='PANTONE 5625 C', note='lighter and greyer'),
                                         dict(name='PANTONE 7742 C', note='much more vivid; only if a brighter leaf is acceptable')],
                     note='Best printed as the CMYK build. The thin rules would print in four inks, so ask the printer about registration, or run the sage as a spot ink.'),
        'cream': dict(label='Cream', hex='#FEFCF3', cmyk_gracol=[0, 0, 5, 0], cmyk_fogra39=[0, 0, 5, 0], pantone_candidates=[],
                      note='Normally the paper itself: choose a warm white or natural uncoated or silk stock and print nothing. Only where cream must sit on bright white paper, use a light yellow tint (the profiles give about C1 M1 Y6 K0; yellow 5 % alone is cleaner on press).'),
    },
}

def lin(c): return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
def lum(h):
    h = h.lstrip('#'); r, g, b = [lin(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)]; return 0.2126 * r + 0.7152 * g + 0.0722 * b
def contrast(a, b):
    la, lb = lum(a), lum(b); return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)
def grade(r): return 'AAA' if r >= 7 else 'AA' if r >= 4.5 else 'AA-large' if r >= 3 else 'fail'

def main():
    hexv = {k: v[0] for k, v in COLORS.items()}
    pairs = []
    for bg in BACKGROUNDS:
        for fg in TEXT:
            if fg == bg: continue
            r = contrast(hexv[fg], hexv[bg])
            if r < 1.25: continue                      # same-family neighbours nobody would pair
            pairs.append(dict(text=fg, background=bg, ratio=round(r - 0.005, 2) if False else float(f'{int(r * 100) / 100:.2f}'), grade=grade(r)))
    json.dump(dict(note='WCAG 2.2 contrast ratios (truncated to 2 dp). AA = 4.5:1 normal text; AA-large = 3:1 for text >= 24 px or >= 18.66 px bold, and for UI components/graphics.',
                   pairs=pairs), open(os.path.join(BRAND, 'contrast.json'), 'w'), indent=1)

    tokens = dict(
        meta=dict(name='Dr. Emily brand tokens', source='reference/brand/office-door-sign.png (canonical)', generated_by='brand/tools/build_tokens.py'),
        color={k: dict(value=v[0], origin=v[1], use=v[2]) for k, v in COLORS.items()},
        font={'family': FONTS, 'files': {'Playfair Display': ['fonts/PlayfairDisplay-Variable.woff2', 'fonts/PlayfairDisplay-Italic-Variable.woff2'],
                                         'Jost': ['fonts/Jost-Variable.woff2', 'fonts/Jost-Italic-Variable.woff2']}},
        typeStyle=TYPE_STYLES, print=PRINT, fontSize=SCALE, space=SPACE, radius=RADII, rule=RULES, frame=FRAME, divider=DIVIDER)
    json.dump(tokens, open(os.path.join(BRAND, 'tokens.json'), 'w'), indent=1, ensure_ascii=False)

    L = ['/* Dr. Emily brand tokens - generated by brand/tools/build_tokens.py; do not edit by hand.',
         '   [brand] = taken from the supplied signage.  [addition] = proposed extension.  [optional] = client to confirm. */', '',
         '@font-face { font-family: "Playfair Display"; font-style: normal; font-weight: 400 900; font-display: swap; src: url("fonts/PlayfairDisplay-Variable.woff2") format("woff2"); }',
         '@font-face { font-family: "Playfair Display"; font-style: italic; font-weight: 400 900; font-display: swap; src: url("fonts/PlayfairDisplay-Italic-Variable.woff2") format("woff2"); }',
         '@font-face { font-family: "Jost"; font-style: normal; font-weight: 100 900; font-display: swap; src: url("fonts/Jost-Variable.woff2") format("woff2"); }',
         '@font-face { font-family: "Jost"; font-style: italic; font-weight: 100 900; font-display: swap; src: url("fonts/Jost-Italic-Variable.woff2") format("woff2"); }', '',
         ':root {', '  /* ---- colour ---- */']
    for k, (v, o, u) in COLORS.items(): L.append(f'  --color-{k}: {v};'.ljust(34) + f'/* [{o}] {u} */')
    L += ['', '  /* semantic aliases */',
          '  --color-bg: var(--color-cream-100);', '  --color-bg-alt: var(--color-cream-200);', '  --color-surface: var(--color-cream-300);',
          '  --color-bg-inverse: var(--color-green-700);', '  --color-text: var(--color-ink);', '  --color-text-muted: var(--color-stone-700);',
          '  --color-heading: var(--color-green-700);', '  --color-text-inverse: var(--color-cream-100);', '  --color-accent: var(--color-sage-500);',
          '  --color-accent-inverse: var(--color-sage-300);', '  --color-link: var(--color-green-700);', '  --color-border: var(--color-cream-400);',
          '  --color-focus: var(--color-green-700);', '', '  /* ---- type ---- */',
          f'  --font-display: {FONTS["display"]};'.ljust(0) + '   /* [brand] wordmark + name line */',
          f'  --font-sans: {FONTS["sans"]};   /* [brand] descriptor + URL */',
          '  --font-body: var(--font-sans);   /* [addition] body copy */', '']
    for k, s in TYPE_STYLES.items():
        L.append(f'  --{k}-weight: {s["weight"]};'.ljust(34) + f'/* [{s["origin"]}] {s["note"]} */')
        L.append(f'  --{k}-tracking: {s["tracking"]};')
    L += ['  --feature-single-storey-a: "ss01";  /* Jost alternate a, as in the artwork descriptor */', '  --body-line-height: 1.6;', '  --heading-line-height: 1.12;', '']
    L += ['  /* type scale [addition] (root 16 px) */'] + [f'  --text-{k}: {v};' for k, v in SCALE.items()]
    L += ['', '  /* spacing [addition] */'] + [f'  --space-{k}: {v};' for k, v in SPACE.items()]
    L += ['', '  /* radii [addition] - the brand is square-cornered; default to none */'] + [f'  --radius-{k}: {v};' for k, v in RADII.items()]
    L += ['', '  /* rule weights - [brand] thin horizontal rules in sage */'] + [f'  --{k}: {v};' for k, v in RULES.items()]
    L += ['', '  /* frame motif - [brand] thick rectangular frame */', f'  --frame-width: {FRAME["width"]};', f'  --frame-inset: {FRAME["inset"]};', '  --frame-color: var(--color-green-700);',
          '', '  /* divider motif - [brand] rule - sprig - rule */', '  --divider-color: var(--color-sage-500);', '  --divider-sprig-width: 3rem;', '  --divider-rule: var(--rule);', '}', '']
    open(os.path.join(BRAND, 'tokens.css'), 'w').write('\n'.join(L))

    rec = [p for p in pairs if p['grade'] in ('AA', 'AAA')]; print(len(pairs), 'pairs;', len(rec), 'pass AA')

if __name__ == '__main__':
    main()
