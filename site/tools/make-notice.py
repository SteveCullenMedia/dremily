#!/usr/bin/env python3
"""Build site/src/pages/privacy-practices.astro from Dr. Emily's own notice.

Source of the words: content/pages/notice-of-privacy-practices.md, which is the practice's existing
notice (reference/current-site/notice-of-privacy-practices.pdf, effective 6/11/2025) carried over
with formatting and four obvious typos fixed. Nothing is reworded here.
usage: python3 tools/make-notice.py <repository root>
"""
import html, re, sys

root = sys.argv[1]
src = open(f'{root}/content/pages/notice-of-privacy-practices.md', encoding='utf-8').read()

# the body runs from section I to just before the acknowledgement block
start = src.index('## I. ')
end = src.index('## Acknowledgement block')
body = src[start:end]

ROMAN = {'I': 1, 'II': 2, 'III': 3, 'IV': 4, 'V': 5, 'VI': 6}


def esc(t):
    t = html.escape(t, quote=False)
    t = t.replace('"', '&quot;')
    return t


def inline(t):
    """Typographic quotes as in the PDF, bold run-in terms."""
    t = esc(t)
    # straight quotes in the markdown stand for the PDF's curly ones
    t = re.sub(r'&quot;([^&]*?)&quot;', r'“\1”', t)
    t = t.replace("'", '’')
    m = re.match(r'\*\*(.+?)\*\*\s*(.*)$', t, re.S)
    if m:
        t = f'<span class="doc-term">{m.group(1)}</span> {m.group(2)}'
    return t.strip()


out, toc = [], []
lines = body.split('\n')
i = 0
state = []  # open lists: 'ul' | 'ol' | 'ola'


def close_to(depth):
    while len(state) > depth:
        kind = state.pop()
        pad = '  ' * (4 + len(state))
        if kind == 'ola':
            out.append(f'{pad}  </ol>')
            out.append(f'{pad}</li>')
        else:
            out.append(f'{pad}</{"ul" if kind == "ul" else "ol"}>')


pending_li = None  # an <li> of the outer ordered list that may still receive a lettered sub-list


def flush_li():
    global pending_li
    if pending_li is not None:
        out.append(pending_li + '</li>')
        pending_li = None


while i < len(lines):
    ln = lines[i]
    i += 1
    if not ln.strip() or ln.strip() == '---':
        continue
    m = re.match(r'## ([IV]+)\. (.+)$', ln)
    if m:
        flush_li(); close_to(0)
        n = ROMAN[m.group(1)]
        text = m.group(2).strip()
        toc.append((f'npp-{n}', f'{m.group(1)}. {text}'))
        out.append('')
        out.append(f'        <h2 id="npp-{n}"><span class="doc-n">{m.group(1)}.</span> {inline(text)}</h2>')
        continue
    m = re.match(r'- (.+)$', ln)
    if m:
        flush_li()
        if not state or state[-1] != 'ul':
            close_to(0)
            out.append('        <ul>')
            state.append('ul')
        out.append(f'          <li>{inline(m.group(1))}</li>')
        continue
    m = re.match(r'(\d+)\. (.+)$', ln)
    if m:
        flush_li()
        if state and state[-1] == 'ola':
            close_to(1)
        if not state or state[-1] != 'ol':
            close_to(0)
            out.append('        <ol role="list">')
            state.append('ol')
        pending_li = f'          <li>{inline(m.group(2))}'
        continue
    m = re.match(r'\s+([a-h])\. (.+)$', ln)
    if m:
        if state[-1] != 'ola':
            out.append(pending_li)
            pending_li = None
            out.append('            <ol role="list" class="doc-alpha">')
            state.append('ola')
        out.append(f'              <li>{inline(m.group(2))}</li>')
        continue
    # a paragraph
    flush_li(); close_to(0)
    out.append(f'        <p>{inline(ln)}</p>')

flush_li(); close_to(0)
body_html = '\n'.join(out).strip('\n')
toc_js = ',\n'.join(f"  {{ id: '{a}', text: {b!r} }}" for a, b in toc)

page = f'''---
/* Notice of Privacy Practices.
   A legal notice. The words are the practice's own existing notice
   (reference/current-site/notice-of-privacy-practices.pdf, in effect since 6/11/2025), carried over
   word for word. The only differences from the PDF are listed in notes/legal-pages.md: list numbers
   restored, four obvious typos, headings out of capitals, the website address, and the intake
   form's acknowledgement block left off. Do not reword, shorten or reorder anything here without
   Dr. Emily and the practice's lawyer.
   This file is written by tools/make-notice.py from that text; tools/check-notice.py compares the
   built page with the PDF word by word. */
import Base from '../layouts/Base.astro';
import DocToc from '../components/DocToc.astro';
import DocEnd from '../components/DocEnd.astro';
import docCss from '../styles/doc.css?url';
import docJs from '../scripts/doc.js?url';

/* The day this page was last changed, as it should read. */
const lastUpdated = 'December 14, 2026';

const title = 'Notice of Privacy Practices | Dr. Emily';
const description = 'Notice of Privacy Practices of Dr. Emily Wojniak-Heselton, LLC: how health information may be used and disclosed and how you can get access to this information.';

const toc = [
{toc_js},
];
---
<Base page="privacy-practices" path="/privacy-practices/" title={{title}} description={{description}}>
<link slot="head" rel="stylesheet" href={{docCss}}>
<div class="view doc" id="privacy-practices">

  <section class="band band--green doc-open" aria-labelledby="npp-title">
    <svg class="doc-open__sprig" aria-hidden="true"><use href="#sprig"/></svg>
    <div class="wrap">
      <p><a class="tlink doc-back" href="/"><svg class="i" aria-hidden="true"><use href="#arrow"/></svg> Back to the home page</a></p>
      <p class="label">Dr. Emily Wojniak-Heselton, LLC</p>
      <h1 class="h-xl" id="npp-title">Notice of <em>Privacy Practices</em></h1>
      <p class="lede"><strong>This notice describes how health information may be used and disclosed and how you can get access to this information. Please review it carefully.</strong></p>
      <p class="doc-open__date">Effective date of this notice: This notice went into effect on 6/11/2025.<br>Last updated: {{lastUpdated}}.</p>
      <button type="button" class="btn btn--light btn--sm doc-print" data-doc-print hidden>Print this notice</button>
    </div>
  </section>

  <section class="band band--cream doc-body" aria-label="The notice">
    <div class="wrap doc-grid">
      <DocToc items={{toc}} />

      <div class="doc-text">
        <address class="doc-contact doc-box">
          <strong>Dr. Emily Wojniak-Heselton, LLC</strong><br>
          6055 Tain Dr., Suites 205-206, Dublin, OH 43017<br>
          <a href="/">dremilypsych.com</a><br>
          <a href="mailto:emily@dremilywh.com">emily@dremilywh.com</a>
        </address>

{body_html}

        <DocEnd current="privacy-practices" />
      </div>
    </div>
  </section>

</div>
<script slot="scripts" is:inline src={{docJs}}></script>
</Base>
'''
open(f'{root}/site/src/pages/privacy-practices.astro', 'w', encoding='utf-8').write(page)
print('sections', len(toc), 'lines', len(page.split('\n')))
