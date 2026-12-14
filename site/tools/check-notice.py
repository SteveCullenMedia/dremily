#!/usr/bin/env python3
"""Word-by-word comparison of the built notice page with the practice's PDF text.
usage: python3 tools/check-notice.py dist/privacy-practices/index.html <text of the PDF, from pdftotext -layout>"""
import difflib, html, re, sys

t = open(sys.argv[1], encoding='utf-8').read()
m = re.search(r'<div class="doc-text">(.*?)<div class="doc-end">', t, re.S).group(1)
m = re.sub(r'<address.*?</address>', ' ', m, flags=re.S)
m = html.unescape(re.sub(r'<[^>]+>', ' ', m))
pdf = open(sys.argv[2], encoding='utf-8').read()
pdf = pdf[pdf.index('I. MY PLEDGE'):pdf.index('Acknowledgement of Receipt')]


def words(s):
    s = s.replace('’', "'").replace('“', '"').replace('”', '"')
    return [w for w in re.split(r'\s+', s.strip()) if w]


a, b = words(pdf), words(m)
print('pdf words', len(a), 'page words', len(b))
la, lb = [w.lower() for w in a], [w.lower() for w in b]
sm = difflib.SequenceMatcher(None, la, lb, autojunk=False)
n = 0
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == 'equal':
        continue
    n += 1
    print(f'{tag:8} pdf: {" ".join(a[i1:i2])!r:60} page: {" ".join(b[j1:j2])!r}')
print('differences', n)
