#!/usr/bin/env python3
"""Assemble index.html from the files in src/.

    python3 build.py

index.html is one document that holds every page as a "view" (a <div class="view" id="...">);
js/site.js shows the view named by the address's #hash. Each view lives in its own file so
that pages can be worked on separately:

    src/head.html            everything up to and including <main>
    src/views/<name>.html    one view each, in the order listed in VIEWS
    src/foot.html            </main>, the footer, the bottom bar and the scripts

A line of the form  <!-- include: partials/x.html -->  is replaced by the contents of src/partials/x.html.
Edit the files in src/, never index.html itself.
"""
import pathlib, re, sys
ROOT = pathlib.Path(__file__).parent
SRC = ROOT / 'src'
VIEWS = ['home', 'fees', 'about', 'media']

def load(p):
    text = (SRC / p).read_text()
    def inc(m):
        return load(m.group(1)).rstrip('\n')
    return re.sub(r'^[ \t]*<!-- include: ([\w./-]+) -->[ \t]*$', inc, text, flags=re.M)

parts = [load('head.html')]
for v in VIEWS:
    f = SRC / 'views' / (v + '.html')
    if f.exists():
        parts.append(load('views/' + v + '.html'))
    else:
        print('note: no src/views/%s.html yet, skipped' % v, file=sys.stderr)
parts.append(load('foot.html'))
out = '\n'.join(p.rstrip('\n') + '\n' for p in parts)
(ROOT / 'index.html').write_text(out)
ids = re.findall(r'<div class="view" id="([\w-]+)"', out)
print('index.html: %d lines, views: %s' % (out.count('\n'), ', '.join(ids)))
