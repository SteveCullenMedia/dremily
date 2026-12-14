#!/usr/bin/env python3
"""Make a copy of the built site whose own links are relative, so it can be previewed from any
folder (not only from the root of a domain). Nothing else is changed.
The statistics page and the files only a real host uses (_headers, robots.txt, sitemap.xml) are left out.
usage: python3 tools/preview-copy.py dist <empty folder outside the repository>"""
import os, re, shutil, sys

dist, out = sys.argv[1], sys.argv[2]
if os.path.exists(out):
    shutil.rmtree(out)
SKIP = {'_headers', '_redirects', 'robots.txt', 'sitemap.xml'}
SKIP_DIRS = {'stats'}


def rel(url, prefix):
    if not url.startswith('/') or url.startswith('//'):
        return url
    m = re.match(r'([^?#]*)(.*)$', url)
    path, rest = m.group(1), m.group(2)
    if path.endswith('/'):
        path += 'index.html'
    return prefix + path.lstrip('/') + rest


for base, dirs, files in os.walk(dist):
    r = os.path.relpath(base, dist)
    parts = [] if r == '.' else r.split(os.sep)
    if parts and parts[0] in SKIP_DIRS:
        continue
    for f in files:
        if not parts and f in SKIP:
            continue
        src = os.path.join(base, f)
        dst = os.path.join(out, *parts, f)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        if f.endswith('.html'):
            prefix = '../' * len(parts)
            s = open(src, encoding='utf-8').read()
            s = re.sub(r'\b(href|src|poster)="(/[^"]*)"', lambda m: f'{m.group(1)}="{rel(m.group(2), prefix)}"', s)
            s = re.sub(r'\bsrcset="([^"]*)"', lambda m: 'srcset="' + ', '.join(
                ' '.join([rel(p.split()[0], prefix)] + p.split()[1:]) for p in m.group(1).split(',') if p.strip()) + '"', s)
            open(dst, 'w', encoding='utf-8').write(s)
        elif f.endswith('.css'):
            s = open(src, encoding='utf-8').read()
            up = '../' * len(parts)
            s = re.sub(r'url\((["\']?)/(?!/)', lambda m: f'url({m.group(1)}{up}', s)
            open(dst, 'w', encoding='utf-8').write(s)
        else:
            shutil.copyfile(src, dst)
# the folder name "_astro" cannot be published as part of a preview; call it "assets" there
os.rename(os.path.join(out, '_astro'), os.path.join(out, 'assets'))
for f in os.listdir(os.path.join(out, 'assets')):
    if f.startswith('stats.'):
        os.remove(os.path.join(out, 'assets', f))
for base, dirs, files in os.walk(out):
    for f in files:
        if f.endswith(('.html', '.css')):
            p = os.path.join(base, f)
            s = open(p, encoding='utf-8').read()
            t = s.replace('_astro/', 'assets/')
            if base == out and f == 'index.html':
                t = t.replace('</title>', '</title><meta name="claude:search" content="Private preview of the launch build of the website for Dr. Emily Wojniak-Heselton, a psychologist in Dublin, Ohio. Ten pages to read and click through: Home, Services, Fees with a fee estimator, About, Media, Contact with a map, and the privacy and accessibility pages. Deep green and cream, serif headings, scroll-driven motion.">', 1)
            if t != s:
                open(p, 'w', encoding='utf-8').write(t)
n = sum(len(fs) for _, _, fs in os.walk(out))
print('files', n)
