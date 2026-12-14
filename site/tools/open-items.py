#!/usr/bin/env python3
"""List what is still open in the page sources, with file and line, as Markdown tables:
   1. words marked "to be confirmed" (class tbc)
   2. hidden placeholder blocks (class only-tbc) and reviewer notes (class slot__note)
   3. buttons that stand in for pages not built yet (data-soon)
NOTES.md is written from this list:   python3 tools/open-items.py
"""
import pathlib, re, html
root = pathlib.Path(__file__).resolve().parent.parent
files = sorted((root / 'src/pages').glob('*.astro')) + sorted((root / 'src/components').glob('*.astro'))
text = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s))).strip()

def inner(src, start):
    """the element that opens at src[start] ('<tag ...>'), returned as (inner html, end index)"""
    m = re.match(r'<(\w+)\b[^>]*>', src[start:]); tag = m.group(1); i = start + m.end(); depth = 1
    for t in re.finditer(r'<(/?)%s\b[^>]*?(/?)>' % tag, src[i:]):
        if t.group(2): continue
        depth += -1 if t.group(1) else 1
        if depth == 0: return src[i:i + t.start()], i + t.end()
    return src[i:], len(src)

tbc, blocks, soon = [], [], []
for f in files:
    src = f.read_text(); rel = 'site/' + str(f.relative_to(root))
    line = lambda i: src.count('\n', 0, i) + 1
    hidden = []   # spans of only-tbc blocks
    for m in re.finditer(r'<\w+\b[^>]*class="[^"]*\b(only-tbc|slot__note)\b[^"]*"[^>]*>', src):
        body, end = inner(src, m.start())
        if any(a <= m.start() < b for a, b in hidden): continue
        hidden.append((m.start(), end))
        idm = re.search(r'\bid="([^"]+)"', m.group(0))
        head = re.search(r'<h[1-6][^>]*>(.*?)</h[1-6]>', body, re.S)
        what = ('section #' + idm.group(1) + ': ' if idm else '') + (text(head.group(1)) if head else text(body)[:110])
        blocks.append((rel, line(m.start()), line(end), 'reviewer note' if m.group(1) == 'slot__note' else 'hidden block', what))
    for m in re.finditer(r'<span\b[^>]*class="[^"]*\btbc\b[^"]*"[^>]*>', src):
        if any(a <= m.start() < b for a, b in hidden): continue
        body, end = inner(src, m.start())
        if any(a <= m.start() < b for a, b in [(x.start(), 0) for x in []]): continue
        tbc.append((rel, line(m.start()), text(body)))
    for m in re.finditer(r'<button\b[^>]*\bdata-soon\b[^>]*>', src):
        body, _ = inner(src, m.start())
        soon.append((rel, line(m.start()), text(body), any(a <= m.start() < b for a, b in hidden)))
# nested tbc spans: keep the outermost only
seen = set(); flat = []
for rel, ln, t in tbc:
    if any(r == rel and t in t2 and (ln, t) != (l2, t2) and l2 <= ln <= l2 + 1 and len(t) < len(t2) for r, l2, t2 in tbc): continue
    flat.append((rel, ln, t))
cell = lambda s: s.replace('|', '\\|')
print('### Shown on the page, marked "to be confirmed" (%d)\n' % len(flat))
print('| File | Line | Words |\n| --- | --- | --- |')
for rel, ln, t in flat: print('| `%s` | %d | %s |' % (rel, ln, cell(t if len(t) < 260 else t[:257] + '…')))
print('\n### Hidden placeholder blocks and reviewer notes, still in the files (%d)\n' % len(blocks))
print('| File | Lines | Kind | What |\n| --- | --- | --- | --- |')
for rel, a, b, kind, what in blocks: print('| `%s` | %s | %s | %s |' % (rel, a if a == b else '%d–%d' % (a, b), kind, cell(what)))
print('\n### Buttons that stand in for pages not built yet (%d)\n' % len(soon))
print('| File | Line | Button | Visible? |\n| --- | --- | --- | --- |')
for rel, ln, t, hid in soon: print('| `%s` | %d | %s | %s |' % (rel, ln, cell(t), 'no (inside a hidden block)' if hid else 'yes'))
